const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Poll = require('../models/Poll');
const MaintenanceBill = require('../models/MaintenanceBill');
const Expense = require('../models/Expense');
const Notice = require('../models/Notice');
const { getBillingLabel } = require('../utils/billingHelper');

const seedDatabaseIfEmpty = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('Database already contains data. Skipping auto-seed.');
      return;
    }

    console.log('Empty database detected. Seeding UrbanEase Greenwood Residency, Hyderabad data...');

    // 1. Seed Users (Flats A-101 to B-304)
    const usersToCreate = [
      {
        name: 'Rajeshwar Rao',
        email: 'admin@urbanease.in',
        password: 'Admin@123',
        phone: '+91 98490 11201',
        flatNumber: 'A-101',
        block: 'A',
        role: 'admin',
        status: 'approved',
        residentType: 'Owner',
      },
      {
        name: 'Ananya Deshmukh',
        email: 'ananya.a102@urbanease.in',
        password: 'Resident@123',
        phone: '+91 98491 22302',
        flatNumber: 'A-102',
        block: 'A',
        role: 'resident',
        status: 'approved',
        residentType: 'Owner',
      },
      {
        name: 'Karthik Reddy',
        email: 'karthik.a201@urbanease.in',
        password: 'Resident@123',
        phone: '+91 98492 33403',
        flatNumber: 'A-201',
        block: 'A',
        role: 'resident',
        status: 'approved',
        residentType: 'Owner',
      },
      {
        name: 'Meenakshi Iyer',
        email: 'meenakshi.a202@urbanease.in',
        password: 'Resident@123',
        phone: '+91 98493 44504',
        flatNumber: 'A-202',
        block: 'A',
        role: 'resident',
        status: 'approved',
        residentType: 'Tenant',
      },
      {
        name: 'Vikramaditya Sharma',
        email: 'vikram.a301@urbanease.in',
        password: 'Resident@123',
        phone: '+91 98494 55605',
        flatNumber: 'A-301',
        block: 'A',
        role: 'resident',
        status: 'approved',
        residentType: 'Owner',
      },
      {
        name: 'Priya Nair',
        email: 'priya.b101@urbanease.in',
        password: 'Resident@123',
        phone: '+91 98495 66706',
        flatNumber: 'B-101',
        block: 'B',
        role: 'resident',
        status: 'approved',
        residentType: 'Owner',
      },
      {
        name: 'Suresh Babu',
        email: 'suresh.b102@urbanease.in',
        password: 'Resident@123',
        phone: '+91 98496 77807',
        flatNumber: 'B-102',
        block: 'B',
        role: 'resident',
        status: 'approved',
        residentType: 'Owner',
      },
      {
        name: 'Lakshmi Narayana',
        email: 'lakshmi.b201@urbanease.in',
        password: 'Resident@123',
        phone: '+91 98497 88908',
        flatNumber: 'B-201',
        block: 'B',
        role: 'resident',
        status: 'approved',
        residentType: 'Tenant',
      },
      {
        name: 'Arjun Kulkarni',
        email: 'arjun.b202@urbanease.in',
        password: 'Resident@123',
        phone: '+91 98498 99009',
        flatNumber: 'B-202',
        block: 'B',
        role: 'resident',
        status: 'pending',
        residentType: 'Owner',
      },
      {
        name: 'Kavita Reddy',
        email: 'kavita.b304@urbanease.in',
        password: 'Resident@123',
        phone: '+91 98499 10110',
        flatNumber: 'B-304',
        block: 'B',
        role: 'resident',
        status: 'pending',
        residentType: 'Tenant',
      },
    ];

    const createdUsers = [];
    for (const u of usersToCreate) {
      const doc = new User(u);
      await doc.save();
      createdUsers.push(doc);
    }

    const adminUser = createdUsers[0];
    const ananya = createdUsers[1]; // A-102
    const karthik = createdUsers[2]; // A-201
    const meenakshi = createdUsers[3]; // A-202
    const vikram = createdUsers[4]; // A-301
    const priya = createdUsers[5]; // B-101
    const suresh = createdUsers[6]; // B-102
    const lakshmi = createdUsers[7]; // B-201

    const approvedUsers = createdUsers.filter((u) => u.status === 'approved');

    // 2. Seed Maintenance Bills (Previous Month + Current Month)
    const now = new Date();
    const curMonth = now.getMonth() + 1;
    const curYear = now.getFullYear();
    const prevMonth = curMonth === 1 ? 12 : curMonth - 1;
    const prevYear = curMonth === 1 ? curYear - 1 : curYear;

    const prevDueDate = new Date(now.getTime() - 18 * 24 * 60 * 60 * 1000); // 18 days ago
    const curDueDateUpcoming = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days from now
    const curDueDateOverdue = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000); // 6 days ago

    const bills = [];
    approvedUsers.forEach((u, idx) => {
      const base = 3200;
      const amenities = 800;

      // Previous month: almost all paid, except B-201 overdue
      const prevPaid = u.flatNumber !== 'B-201';
      bills.push({
        flatNumber: u.flatNumber,
        block: u.block,
        residentId: u._id,
        residentName: u.name,
        billingMonth: prevMonth,
        billingYear: prevYear,
        billingLabel: getBillingLabel(prevMonth, prevYear),
        baseMaintenance: base,
        commonAmenities: amenities,
        lateFeePerDay: 25,
        lateFee: prevPaid ? 0 : 18 * 25,
        dueDate: prevDueDate,
        status: prevPaid ? 'Paid' : 'Overdue',
        totalAmount: prevPaid ? base + amenities : base + amenities + 18 * 25,
        transactionId: prevPaid ? `TXN-UE-${prevYear}${String(prevMonth).padStart(2, '0')}-${100 + idx}` : '',
        receiptNumber: prevPaid ? `RCPT-GR-${prevYear}${String(prevMonth).padStart(2, '0')}-${100 + idx}` : '',
        paymentMethod: prevPaid ? (idx % 2 === 0 ? 'UPI (GPay/PhonePe)' : 'Credit/Debit Card') : '',
        paidAt: prevPaid ? new Date(prevDueDate.getTime() - 2 * 24 * 60 * 60 * 1000) : null,
        paidBy: prevPaid ? u._id : null,
      });

      // Current month: A-101, A-201, B-101 paid; A-102 (Ananya) & A-202 & B-102 unpaid/overdue so demo resident can pay
      const isPaidCur = ['A-101', 'A-201', 'B-101'].includes(u.flatNumber);
      const isOverdueCur = ['A-102', 'B-102'].includes(u.flatNumber);
      const curDue = isOverdueCur ? curDueDateOverdue : curDueDateUpcoming;
      const daysLate = isOverdueCur ? 6 : 0;

      bills.push({
        flatNumber: u.flatNumber,
        block: u.block,
        residentId: u._id,
        residentName: u.name,
        billingMonth: curMonth,
        billingYear: curYear,
        billingLabel: getBillingLabel(curMonth, curYear),
        baseMaintenance: base,
        commonAmenities: amenities,
        lateFeePerDay: 25,
        lateFee: isPaidCur ? 0 : daysLate * 25,
        dueDate: curDue,
        status: isPaidCur ? 'Paid' : isOverdueCur ? 'Overdue' : 'Unpaid',
        totalAmount: isPaidCur ? base + amenities : base + amenities + daysLate * 25,
        transactionId: isPaidCur ? `TXN-UE-${curYear}${String(curMonth).padStart(2, '0')}-${200 + idx}` : '',
        receiptNumber: isPaidCur ? `RCPT-GR-${curYear}${String(curMonth).padStart(2, '0')}-${200 + idx}` : '',
        paymentMethod: isPaidCur ? 'UPI (Razorpay)' : '',
        paidAt: isPaidCur ? new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) : null,
        paidBy: isPaidCur ? u._id : null,
      });
    });

    await MaintenanceBill.insertMany(bills);

    // 3. Seed Society Expenses
    const expenses = [
      {
        title: 'Monthly Security Guard Salaries (4 Shifts)',
        category: 'Security Salaries',
        amount: 42000,
        expenseDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
        vendor: 'Deccan Shield Security Services Pvt Ltd',
        invoiceNumber: 'DSS-2026-884',
        notes: 'Day & night gate security coverage for Blocks A & B.',
        recordedBy: adminUser._id,
      },
      {
        title: 'Kone Passenger Lift Annual Maintenance (Q4)',
        category: 'Lift AMC',
        amount: 14500,
        expenseDate: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
        vendor: 'Kone Elevator India',
        invoiceNumber: 'KONE-HYD-4412',
        notes: 'Preventive inspection and brake calibration for Block A & B lifts.',
        recordedBy: adminUser._id,
      },
      {
        title: 'DG Set Diesel Refill (100 Litres)',
        category: 'Generator Diesel',
        amount: 9850,
        expenseDate: new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000),
        vendor: 'Madhapur HP Fuel Station',
        invoiceNumber: 'HP-INV-9921',
        notes: 'Backup diesel procurement for 125 kVA society generator.',
        recordedBy: adminUser._id,
      },
      {
        title: 'Common Corridor & Clubhouse Electricity Bill',
        category: 'Common Electricity',
        amount: 11800,
        expenseDate: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000),
        vendor: 'TSSPDCL Hyderabad',
        invoiceNumber: 'TS-SC-773201',
        notes: 'Basement parking, staircase, lift, and perimeter street lights.',
        recordedBy: adminUser._id,
      },
      {
        title: 'Garden Landscaping & Seasonal Pruning',
        category: 'Gardening',
        amount: 6500,
        expenseDate: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
        vendor: 'Haritha Nursery & Garden Care',
        invoiceNumber: 'HNG-319',
        notes: 'Lawn mowing, organic manure, and entrance planters.',
        recordedBy: adminUser._id,
      },
      {
        title: 'Overhead Sump & Tank Sanitization',
        category: 'Water & Plumbing',
        amount: 5200,
        expenseDate: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000),
        vendor: 'AquaPure Hygiene Services',
        invoiceNumber: 'APH-607',
        notes: 'Chlorination and pressure wash for 40,000L overhead tanks.',
        recordedBy: adminUser._id,
      },
    ];
    await Expense.insertMany(expenses);

    // 4. Seed Complaints
    const complaints = [
      {
        title: 'Kitchen Sink Pipe Minor Leakage in Utility Shaft',
        category: 'Plumbing',
        description:
          'Water is dripping slowly from the main vertical PVC joint behind the utility area of Flat A-102 during peak morning water supply hours.',
        imageUrl: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80',
        flatNumber: ananya.flatNumber,
        block: ananya.block,
        raisedBy: ananya._id,
        status: 'In Progress',
        assignedStaff: 'Ramesh - Plumber',
        adminNotes: 'Plumber inspected the shaft; replacement coupler scheduled for today 4 PM.',
      },
      {
        title: 'Basement Parking Bay B-12 LED Tube Flickering',
        category: 'Electrical',
        description:
          'Two overhead LED battens near pillar B-12 in basement parking have been flickering continuously, making visibility difficult at night.',
        imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80',
        flatNumber: ananya.flatNumber,
        block: ananya.block,
        raisedBy: ananya._id,
        status: 'Resolved',
        assignedStaff: 'Suresh - Electrician',
        adminNotes: 'Replaced faulty choke and installed new 20W Philips LED batten.',
        resolvedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
        rating: null,
        feedbackComment: '',
      },
      {
        title: 'Block B Passenger Lift Door Sensor Delay',
        category: 'Lift/Common Area',
        description:
          'The Block B lift infrared door sensor occasionally takes 5–6 seconds to respond when residents enter from the 2nd floor.',
        imageUrl: '',
        flatNumber: priya.flatNumber,
        block: priya.block,
        raisedBy: priya._id,
        status: 'Open',
        assignedStaff: '',
        adminNotes: '',
      },
      {
        title: 'Visitor Entry Boom Barrier Remote Unresponsive',
        category: 'Security',
        description:
          'The exit gate boom barrier remote at the main security cabin needed manual lifting twice this morning around 8:30 AM.',
        imageUrl: '',
        flatNumber: karthik.flatNumber,
        block: karthik.block,
        raisedBy: karthik._id,
        status: 'In Progress',
        assignedStaff: 'Mahesh - Security',
        adminNotes: 'Battery replaced in remote; vendor technician checking receiver coil.',
      },
      {
        title: 'Staircase Landing Sweeping Missed on 2nd Floor',
        category: 'Cleaning',
        description:
          'Dry leaves and dust accumulated near the Block A 2nd-floor fire exit staircase after yesterday evening wind.',
        imageUrl: '',
        flatNumber: meenakshi.flatNumber,
        block: meenakshi.block,
        raisedBy: meenakshi._id,
        status: 'Resolved',
        assignedStaff: 'Lakshmi - Housekeeping',
        adminNotes: 'Deep swept and mopped all landings in Block A.',
        resolvedAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000),
        rating: 5,
        feedbackComment: 'Cleaned promptly within two hours of reporting. Very neat work.',
      },
      {
        title: 'Intercom Buzzing Noise in Flat A-301',
        category: 'Electrical',
        description:
          'Frequent static noise on the security intercom handset whenever the main gate guard calls Flat A-301.',
        imageUrl: '',
        flatNumber: vikram.flatNumber,
        block: vikram.block,
        raisedBy: vikram._id,
        status: 'Resolved',
        assignedStaff: 'Suresh - Electrician',
        adminNotes: 'Re-terminated RJ11 junction box at 3rd floor distribution panel.',
        resolvedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
        rating: 4,
        feedbackComment: 'Voice clarity is completely restored now. Thank you.',
      },
    ];
    await Complaint.insertMany(complaints);

    // 5. Seed Polls (Active + Closed History)
    const polls = [
      {
        title: 'Install EV Fast-Charging Points in Visitor Parking Bays?',
        description:
          'Proposal to allocate 2 covered visitor bays near Gate 1 for 7.4kW shared AC EV chargers with pay-per-use RFID billing for Greenwood Residency residents.',
        options: [
          { text: 'Yes, approve ₹1.2L from Reserve Fund', votesCount: 4 },
          { text: 'Yes, but only via zero-capex vendor model', votesCount: 2 },
          { text: 'Defer decision to next AGM', votesCount: 0 },
        ],
        closingDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
        isClosed: false,
        createdBy: adminUser._id,
        votedFlats: ['A-101', 'A-201', 'A-301', 'B-101', 'A-202', 'B-102'],
        votes: [
          { flatNumber: 'A-101', userId: adminUser._id, optionIndex: 0 },
          { flatNumber: 'A-201', userId: karthik._id, optionIndex: 0 },
          { flatNumber: 'A-301', userId: vikram._id, optionIndex: 0 },
          { flatNumber: 'B-101', userId: priya._id, optionIndex: 0 },
          { flatNumber: 'A-202', userId: meenakshi._id, optionIndex: 1 },
          { flatNumber: 'B-102', userId: suresh._id, optionIndex: 1 },
        ],
      },
      {
        title: 'Weekend Clubhouse Yoga & Senior Citizens Walk Timing',
        description:
          'Select the preferred morning slot for society-sponsored instructor-led yoga and stretching sessions on the Terrace Lawn.',
        options: [
          { text: '6:30 AM – 7:30 AM (Sat & Sun)', votesCount: 3 },
          { text: '7:30 AM – 8:30 AM (Sat & Sun)', votesCount: 1 },
          { text: 'Evening 6:00 PM – 7:00 PM', votesCount: 1 },
        ],
        closingDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
        isClosed: false,
        createdBy: adminUser._id,
        votedFlats: ['A-101', 'A-201', 'B-101', 'B-201', 'A-301'],
        votes: [
          { flatNumber: 'A-101', userId: adminUser._id, optionIndex: 0 },
          { flatNumber: 'A-201', userId: karthik._id, optionIndex: 0 },
          { flatNumber: 'B-101', userId: priya._id, optionIndex: 0 },
          { flatNumber: 'B-201', userId: lakshmi._id, optionIndex: 1 },
          { flatNumber: 'A-301', userId: vikram._id, optionIndex: 2 },
        ],
      },
      {
        title: 'Adopt Biometric + QR Code Entry for Domestic Help & Delivery Staff',
        description:
          'Closed resolution to upgrade the main gate security register to digital QR passes for daily maids, drivers, and couriers.',
        options: [
          { text: 'Approve QR + Biometric Upgrade', votesCount: 7 },
          { text: 'Continue with Paper Register', votesCount: 1 },
        ],
        closingDate: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000),
        isClosed: true,
        createdBy: adminUser._id,
        votedFlats: ['A-101', 'A-102', 'A-201', 'A-202', 'A-301', 'B-101', 'B-102', 'B-201'],
        votes: [
          { flatNumber: 'A-101', userId: adminUser._id, optionIndex: 0 },
          { flatNumber: 'A-102', userId: ananya._id, optionIndex: 0 },
          { flatNumber: 'A-201', userId: karthik._id, optionIndex: 0 },
          { flatNumber: 'A-202', userId: meenakshi._id, optionIndex: 0 },
          { flatNumber: 'A-301', userId: vikram._id, optionIndex: 0 },
          { flatNumber: 'B-101', userId: priya._id, optionIndex: 0 },
          { flatNumber: 'B-102', userId: suresh._id, optionIndex: 0 },
          { flatNumber: 'B-201', userId: lakshmi._id, optionIndex: 1 },
        ],
      },
    ];
    await Poll.insertMany(polls);

    // 6. Seed Notices
    const notices = [
      {
        title: 'Scheduled Water Supply Shutdown for Sump Valve Replacement',
        content:
          'Dear Residents of Greenwood Residency, main municipal water inlet valves will be serviced tomorrow between 11:00 AM and 3:00 PM. Overhead tanks are filled to 100% capacity; please use water judiciously during this 4-hour maintenance window.',
        category: 'Emergency',
        isPinned: true,
        attachmentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        attachmentLabel: 'Water Maintenance Schedule Circular (PDF)',
        notifyAlertSent: true,
        notifiedFlatsCount: approvedUsers.length,
        postedBy: adminUser._id,
      },
      {
        title: 'Monthly General Body & Financial Review Meeting — Block A Clubhouse',
        content:
          'All flat owners and tenants are invited to the monthly governance review meeting this Sunday at 10:30 AM in the Clubhouse Hall. Agenda includes Q4 Lift AMC review, EV charging proposal, and rainwater harvesting audit.',
        category: 'Meeting',
        isPinned: false,
        attachmentUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        attachmentLabel: 'Meeting Agenda & Budget Summary (PDF)',
        notifyAlertSent: true,
        notifiedFlatsCount: approvedUsers.length,
        postedBy: adminUser._id,
      },
      {
        title: 'Greenwood Residency Annual Community Cultural & Dinner Night',
        content:
          'Join neighbours and families at the Central Courtyard this Saturday from 6:30 PM onwards for kids talent showcase, acoustic music, and Hyderabadi community dinner. RSVP at the clubhouse desk by Thursday.',
        category: 'Events',
        isPinned: false,
        attachmentUrl: '',
        attachmentLabel: '',
        notifyAlertSent: true,
        notifiedFlatsCount: approvedUsers.length,
        postedBy: adminUser._id,
      },
      {
        title: 'Revised Two-Wheeler & Visitor Parking Guidelines',
        content:
          'Kindly display your Greenwood Residency windshield sticker on all resident vehicles. Visitor vehicles must park strictly in designated guest bays near the South Gate.',
        category: 'General',
        isPinned: false,
        attachmentUrl: '',
        attachmentLabel: '',
        notifyAlertSent: true,
        notifiedFlatsCount: approvedUsers.length,
        postedBy: adminUser._id,
      },
    ];
    await Notice.insertMany(notices);

    console.log('UrbanEase auto-seed completed successfully for Greenwood Residency, Hyderabad.');
  } catch (error) {
    console.error('Error during database auto-seed:', error.message);
  }
};

module.exports = seedDatabaseIfEmpty;
