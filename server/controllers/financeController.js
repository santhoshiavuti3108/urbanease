const MaintenanceBill = require('../models/MaintenanceBill');
const Expense = require('../models/Expense');
const { computeBillTotals } = require('../utils/billingHelper');

// GET /api/finance/bills
const getBills = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role !== 'admin') {
      filter.flatNumber = req.user.flatNumber;
    } else {
      if (req.query.flatNumber && req.query.flatNumber !== 'All') {
        filter.flatNumber = req.query.flatNumber.toUpperCase();
      }
      if (req.query.billingLabel && req.query.billingLabel !== 'All') {
        filter.billingLabel = req.query.billingLabel;
      }
    }

    const rawBills = await MaintenanceBill.find(filter).sort({
      billingYear: -1,
      billingMonth: -1,
      flatNumber: 1,
    });

    const bills = rawBills.map((b) => computeBillTotals(b));
    const filteredBills =
      req.query.status && req.query.status !== 'All'
        ? bills.filter((b) => b.status === req.query.status)
        : bills;

    return res.json({ bills: filteredBills });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch maintenance bills.' });
  }
};

// POST /api/finance/bills/:id/pay
const payMaintenanceBill = async (req, res) => {
  try {
    const { paymentMethod } = req.body;
    const bill = await MaintenanceBill.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({ message: 'Maintenance bill not found.' });
    }

    if (req.user.role !== 'admin' && bill.flatNumber !== req.user.flatNumber) {
      return res.status(403).json({ message: 'You can only pay bills belonging to your own flat.' });
    }

    if (bill.status === 'Paid') {
      return res.status(400).json({ message: 'This maintenance bill is already paid.' });
    }

    const computed = computeBillTotals(bill);
    const now = new Date();
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const dateStamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate()
    ).padStart(2, '0')}`;

    bill.lateFee = computed.lateFee;
    bill.totalAmount = computed.totalAmount;
    bill.status = 'Paid';
    bill.transactionId = `TXN-UE-${dateStamp}-${randomCode}`;
    bill.receiptNumber = `RCPT-GR-${dateStamp}-${randomCode}`;
    bill.paymentMethod = paymentMethod || 'UPI (Razorpay)';
    bill.paidAt = now;
    bill.paidBy = req.user._id;

    await bill.save();

    return res.json({
      message: 'Payment successful! Receipt generated.',
      bill: computeBillTotals(bill),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Payment processing failed.' });
  }
};

// GET /api/finance/expenses
const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find()
      .populate('recordedBy', 'name flatNumber')
      .sort({ expenseDate: -1 });
    return res.json({ expenses });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch society expenses.' });
  }
};

// POST /api/finance/expenses (Admin only)
const createExpense = async (req, res) => {
  try {
    const { title, category, amount, expenseDate, vendor, invoiceNumber, notes } = req.body;
    if (!title || !category || !amount) {
      return res.status(400).json({ message: 'Title, category, and amount are required.' });
    }

    const expense = await Expense.create({
      title: title.trim(),
      category,
      amount: Number(amount),
      expenseDate: expenseDate ? new Date(expenseDate) : new Date(),
      vendor: vendor ? vendor.trim() : '',
      invoiceNumber: invoiceNumber ? invoiceNumber.trim() : '',
      notes: notes ? notes.trim() : '',
      recordedBy: req.user._id,
    });

    const populated = await Expense.findById(expense._id).populate('recordedBy', 'name flatNumber');
    return res.status(201).json({
      message: 'Society expense recorded successfully.',
      expense: populated,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to record expense.' });
  }
};

// DELETE /api/finance/expenses/:id (Admin only)
const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) {
      return res.status(404).json({ message: 'Expense record not found.' });
    }
    return res.json({ message: 'Expense deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete expense.' });
  }
};

// GET /api/finance/summary (Visible to ALL residents for financial transparency)
const getFinancialTransparencySummary = async (req, res) => {
  try {
    const [rawBills, expenses] = await Promise.all([
      MaintenanceBill.find(),
      Expense.find().sort({ expenseDate: -1 }),
    ]);

    const bills = rawBills.map((b) => computeBillTotals(b));

    let totalBilled = 0;
    let totalCollected = 0;
    let totalPending = 0;
    let paidBillsCount = 0;
    let unpaidBillsCount = 0;
    let overdueBillsCount = 0;

    const monthlyMap = {};

    bills.forEach((b) => {
      totalBilled += b.totalAmount;
      if (!monthlyMap[b.billingLabel]) {
        monthlyMap[b.billingLabel] = {
          label: b.billingLabel,
          incomeCollected: 0,
          billedAmount: 0,
          expenses: 0,
          sortKey: b.billingYear * 100 + b.billingMonth,
        };
      }
      monthlyMap[b.billingLabel].billedAmount += b.totalAmount;

      if (b.status === 'Paid') {
        totalCollected += b.totalAmount;
        paidBillsCount += 1;
        monthlyMap[b.billingLabel].incomeCollected += b.totalAmount;
      } else {
        totalPending += b.totalAmount;
        if (b.status === 'Overdue') overdueBillsCount += 1;
        else unpaidBillsCount += 1;
      }
    });

    let totalExpenses = 0;
    const categoryBreakdown = {};

    expenses.forEach((exp) => {
      totalExpenses += exp.amount;
      categoryBreakdown[exp.category] = (categoryBreakdown[exp.category] || 0) + exp.amount;

      const d = new Date(exp.expenseDate);
      const label = d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
      const sortKey = d.getFullYear() * 100 + (d.getMonth() + 1);
      if (!monthlyMap[label]) {
        monthlyMap[label] = {
          label,
          incomeCollected: 0,
          billedAmount: 0,
          expenses: 0,
          sortKey,
        };
      }
      monthlyMap[label].expenses += exp.amount;
    });

    const monthlyComparison = Object.values(monthlyMap).sort((a, b) => a.sortKey - b.sortKey);

    const expenseByCategory = Object.entries(categoryBreakdown)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    const collectionRate = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;

    return res.json({
      summary: {
        totalBilled,
        totalCollected,
        totalPending,
        totalExpenses,
        netBalance: totalCollected - totalExpenses,
        collectionRate,
        paidBillsCount,
        unpaidBillsCount,
        overdueBillsCount,
        totalBillsCount: bills.length,
        expenseByCategory,
        monthlyComparison,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to compute financial summary.' });
  }
};

module.exports = {
  getBills,
  payMaintenanceBill,
  getExpenses,
  createExpense,
  deleteExpense,
  getFinancialTransparencySummary,
};
