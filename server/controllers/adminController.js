const User = require('../models/User');
const MaintenanceBill = require('../models/MaintenanceBill');
const Complaint = require('../models/Complaint');
const Poll = require('../models/Poll');
const Expense = require('../models/Expense');
const { computeBillTotals, getBillingLabel } = require('../utils/billingHelper');

// GET /api/admin/residents
const getAllResidents = async (req, res) => {
  try {
    const [users, rawBills] = await Promise.all([
      User.find().select('-password').sort({ status: 1, block: 1, flatNumber: 1 }),
      MaintenanceBill.find(),
    ]);

    const bills = rawBills.map((b) => computeBillTotals(b));

    const residents = users.map((u) => {
      const flatBills = bills.filter((b) => b.flatNumber === u.flatNumber);
      const pendingBills = flatBills.filter((b) => b.status !== 'Paid');
      const overdueCount = pendingBills.filter((b) => b.status === 'Overdue').length;
      const pendingAmount = pendingBills.reduce((sum, b) => sum + b.totalAmount, 0);

      let paymentStatus = 'No Bills';
      if (flatBills.length > 0) {
        if (overdueCount > 0) paymentStatus = 'Overdue';
        else if (pendingBills.length > 0) paymentStatus = 'Unpaid';
        else paymentStatus = 'Paid';
      }

      return {
        ...u.toObject(),
        paymentStatus,
        pendingAmount,
        totalBillsCount: flatBills.length,
      };
    });

    return res.json({ residents });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch residents.' });
  }
};

// PATCH /api/admin/residents/:id/status
const updateResidentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Resident not found.' });
    }

    if (user.role === 'admin' && status !== 'approved') {
      return res.status(400).json({ message: 'Cannot deactivate an active Society Admin account.' });
    }

    user.status = status;
    await user.save();

    return res.json({
      message: `Resident ${user.name} (${user.flatNumber}) marked as ${status}.`,
      resident: user,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update resident status.' });
  }
};

// POST /api/admin/bills/generate
const generateMonthlyBills = async (req, res) => {
  try {
    const {
      billingMonth,
      billingYear,
      baseMaintenance = 3200,
      commonAmenities = 800,
      lateFeePerDay = 25,
      dueDate,
    } = req.body;

    const month = Number(billingMonth);
    const year = Number(billingYear);
    if (!month || month < 1 || month > 12 || !year) {
      return res.status(400).json({ message: 'Valid billing month (1-12) and year are required.' });
    }

    const due = dueDate ? new Date(dueDate) : new Date(year, month - 1, 10);
    if (Number.isNaN(due.getTime())) {
      return res.status(400).json({ message: 'Invalid due date.' });
    }

    const approvedResidents = await User.find({ status: 'approved' });
    if (approvedResidents.length === 0) {
      return res.status(400).json({ message: 'No approved residents found to generate bills.' });
    }

    const existingBills = await MaintenanceBill.find({
      billingMonth: month,
      billingYear: year,
    });
    const existingFlats = new Set(existingBills.map((b) => b.flatNumber));

    const label = getBillingLabel(month, year);
    const base = Number(baseMaintenance);
    const amenities = Number(commonAmenities);
    const perDay = Number(lateFeePerDay);

    const newBills = [];
    const seenFlats = new Set();

    for (const resident of approvedResidents) {
      if (existingFlats.has(resident.flatNumber) || seenFlats.has(resident.flatNumber)) {
        continue;
      }
      seenFlats.add(resident.flatNumber);

      newBills.push({
        flatNumber: resident.flatNumber,
        block: resident.block,
        residentId: resident._id,
        residentName: resident.name,
        billingMonth: month,
        billingYear: year,
        billingLabel: label,
        baseMaintenance: base,
        commonAmenities: amenities,
        lateFeePerDay: perDay,
        lateFee: 0,
        dueDate: due,
        status: due < new Date() ? 'Overdue' : 'Unpaid',
        totalAmount: base + amenities,
      });
    }

    if (newBills.length > 0) {
      await MaintenanceBill.insertMany(newBills);
    }

    return res.status(201).json({
      message:
        newBills.length > 0
          ? `Generated ${newBills.length} bills for ${label} (${existingFlats.size} flats already billed).`
          : `All approved flats already have bills generated for ${label}.`,
      createdCount: newBills.length,
      skippedCount: existingFlats.size,
      billingLabel: label,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to generate monthly bills.' });
  }
};

// GET /api/admin/kpis
const getAdminKPIs = async (req, res) => {
  try {
    const [users, complaints, polls, rawBills, expenses] = await Promise.all([
      User.find().select('-password'),
      Complaint.find(),
      Poll.find(),
      MaintenanceBill.find(),
      Expense.find(),
    ]);

    const approvedFlats = new Set(
      users.filter((u) => u.status === 'approved').map((u) => u.flatNumber)
    );
    const totalApprovedFlats = approvedFlats.size || 1;
    const pendingRegistrations = users.filter((u) => u.status === 'pending').length;

    // 1. Complaint Resolution Rate
    const totalComplaints = complaints.length;
    const resolvedComplaints = complaints.filter((c) => c.status === 'Resolved').length;
    const openComplaints = complaints.filter((c) => c.status === 'Open').length;
    const inProgressComplaints = complaints.filter((c) => c.status === 'In Progress').length;
    const complaintResolutionRate =
      totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 100;

    const ratedComplaints = complaints.filter((c) => typeof c.rating === 'number' && c.rating > 0);
    const avgComplaintRating =
      ratedComplaints.length > 0
        ? Number(
            (
              ratedComplaints.reduce((sum, c) => sum + c.rating, 0) / ratedComplaints.length
            ).toFixed(1)
          )
        : 0;

    // 2. Maintenance Fee Collection Rate (%)
    const bills = rawBills.map((b) => computeBillTotals(b));
    const totalBilled = bills.reduce((sum, b) => sum + b.totalAmount, 0);
    const totalCollected = bills
      .filter((b) => b.status === 'Paid')
      .reduce((sum, b) => sum + b.totalAmount, 0);
    const feeCollectionRate =
      totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;

    // 3. Voting Participation Rate (%)
    const totalPollParticipation = polls.reduce((sum, p) => {
      const rate = Math.min(100, ((p.votedFlats?.length || 0) / totalApprovedFlats) * 100);
      return sum + rate;
    }, 0);
    const votingParticipationRate =
      polls.length > 0 ? Math.round(totalPollParticipation / polls.length) : 0;

    // 4. Resident Engagement & Monthly Financial Transparency Score
    const transparencyBonus = expenses.length > 0 ? 100 : 50;
    const engagementTransparencyScore = Math.round(
      complaintResolutionRate * 0.3 +
        feeCollectionRate * 0.3 +
        votingParticipationRate * 0.25 +
        transparencyBonus * 0.15
    );

    return res.json({
      kpis: {
        complaintResolutionRate,
        totalComplaints,
        resolvedComplaints,
        openComplaints,
        inProgressComplaints,
        avgComplaintRating,
        feeCollectionRate,
        totalBilled,
        totalCollected,
        votingParticipationRate,
        totalPolls: polls.length,
        engagementTransparencyScore,
        approvedFlatsCount: approvedFlats.size,
        pendingRegistrations,
        totalExpensesLogged: expenses.length,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to compute society KPIs.' });
  }
};

module.exports = {
  getAllResidents,
  updateResidentStatus,
  generateMonthlyBills,
  getAdminKPIs,
};
