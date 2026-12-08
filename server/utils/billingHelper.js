const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const getBillingLabel = (month, year) => {
  const name = MONTH_NAMES[(month - 1 + 12) % 12] || 'Month';
  return `${name} ${year}`;
};

/**
 * Computes late fee & effective status dynamically for unpaid bills past dueDate.
 * Late fee = daysOverdue * lateFeePerDay (capped reasonably or exact per day).
 */
const computeBillTotals = (billDoc, referenceDate = new Date()) => {
  const bill = billDoc.toObject ? billDoc.toObject() : { ...billDoc };
  const base = Number(bill.baseMaintenance || 0);
  const amenities = Number(bill.commonAmenities || 0);
  const ratePerDay = Number(bill.lateFeePerDay ?? 25);

  if (bill.status === 'Paid') {
    const storedLateFee = Number(bill.lateFee || 0);
    return {
      ...bill,
      lateFee: storedLateFee,
      totalAmount: Number(bill.totalAmount || base + amenities + storedLateFee),
      daysOverdue: 0,
    };
  }

  const due = new Date(bill.dueDate);
  const diffMs = referenceDate.getTime() - due.getTime();
  const daysOverdue = diffMs > 0 ? Math.floor(diffMs / (1000 * 60 * 60 * 24)) : 0;

  if (daysOverdue > 0) {
    const computedLateFee = daysOverdue * ratePerDay;
    return {
      ...bill,
      status: 'Overdue',
      daysOverdue,
      lateFee: computedLateFee,
      totalAmount: base + amenities + computedLateFee,
    };
  }

  return {
    ...bill,
    status: 'Unpaid',
    daysOverdue: 0,
    lateFee: 0,
    totalAmount: base + amenities,
  };
};

module.exports = {
  MONTH_NAMES,
  getBillingLabel,
  computeBillTotals,
};
