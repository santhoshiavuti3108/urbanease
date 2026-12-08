import { useEffect, useState } from 'react';
import {
  IndianRupee,
  CreditCard,
  Printer,
  Plus,
  Trash2,
  CheckCircle2,
  X,
  Receipt,
  PieChart,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatINR, formatDate, formatDateTime } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';
import UrbanEaseLogo from '../components/UrbanEaseLogo';

const EXPENSE_CATEGORIES = [
  'Security Salaries',
  'Generator Diesel',
  'Gardening',
  'Lift AMC',
  'Water & Plumbing',
  'Common Electricity',
  'Repairs & Others',
];

const FinancePage = () => {
  const { user, isAdmin } = useAuth();
  const [bills, setBills] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [billStatusFilter, setBillStatusFilter] = useState('All');

  // Payment Gateway Modal State
  const [payingBill, setPayingBill] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI (Razorpay — GPay / PhonePe)');
  const [processingPay, setProcessingPay] = useState(false);

  // Printable Receipt Modal State
  const [receiptBill, setReceiptBill] = useState(null);

  // Admin Expense Form State
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    title: '',
    category: 'Security Salaries',
    amount: '',
    vendor: '',
    invoiceNumber: '',
    expenseDate: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const [bannerMsg, setBannerMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadFinanceData = async () => {
    setLoading(true);
    try {
      const [billsRes, expRes, sumRes] = await Promise.all([
        api.get('/finance/bills'),
        api.get('/finance/expenses'),
        api.get('/finance/summary'),
      ]);
      setBills(billsRes.data.bills);
      setExpenses(expRes.data.expenses);
      setSummary(sumRes.data.summary);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to load financial records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFinanceData();
  }, []);

  const handleConfirmPayment = async () => {
    if (!payingBill) return;
    setProcessingPay(true);
    setErrorMsg('');
    try {
      const { data } = await api.post(`/finance/bills/${payingBill._id}/pay`, {
        paymentMethod,
      });
      setPayingBill(null);
      setReceiptBill(data.bill);
      setBannerMsg(
        `Payment completed! Transaction ID: ${data.bill.transactionId}. Receipt is ready.`
      );
      loadFinanceData();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Payment failed.');
    } finally {
      setProcessingPay(false);
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await api.post('/finance/expenses', expenseForm);
      setBannerMsg('Society expense logged and reflected in the Financial Transparency Dashboard.');
      setShowExpenseForm(false);
      setExpenseForm({
        title: '',
        category: 'Security Salaries',
        amount: '',
        vendor: '',
        invoiceNumber: '',
        expenseDate: new Date().toISOString().split('T')[0],
        notes: '',
      });
      loadFinanceData();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to record expense.');
    }
  };

  const handleDeleteExpense = async (id) => {
    setErrorMsg('');
    try {
      await api.delete(`/finance/expenses/${id}`);
      setBannerMsg('Expense entry removed.');
      loadFinanceData();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to delete expense.');
    }
  };

  const filteredBills =
    billStatusFilter === 'All' ? bills : bills.filter((b) => b.status === billStatusFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#7C5DFA]">
            UrbanEase — Easy Urban Management
          </p>
          <h1 className="text-3xl font-extrabold text-[#1E1E2E]">
            Finance, Maintenance Billing & Transparency
          </h1>
          <p className="text-sm text-[#52526B] mt-1">
            Pay monthly maintenance in INR (₹), download official UrbanEase receipts, and audit
            society income vs. expenses.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="ue-btn-outline shrink-0"
        >
          <Printer className="w-4 h-4 text-[#7C5DFA]" />
          <span>Print Financial Report</span>
        </button>
      </div>

      {bannerMsg && (
        <div className="ue-card p-4 bg-[#EDE9FE] border-[#DDD6FE] text-[#6D28D9] font-semibold flex items-center gap-2 no-print">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{bannerMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="ue-card p-4 bg-[#F8F9FB] border-[#1E1E2E] text-[#1E1E2E] font-semibold no-print">
          {errorMsg}
        </div>
      )}

      {/* Income vs Expense Financial Transparency Dashboard (Visible to ALL Residents) */}
      {summary && (
        <section className="ue-card p-6 sm:p-8 space-y-6 print-only-container">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7C5DFA]">
                <PieChart className="w-4 h-4" />
                <span>Open Society Financial Transparency Dashboard</span>
              </div>
              <h2 className="text-2xl font-bold text-[#1E1E2E] mt-1">
                Income vs. Expense Summary — Greenwood Residency
              </h2>
            </div>
            <div className="text-right">
              <div className="text-xs font-semibold text-[#52526B]">Collection Efficiency</div>
              <div className="text-2xl font-extrabold text-[#7C5DFA]">{summary.collectionRate}%</div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl bg-[#F8F9FB] border border-[#E5E7EB] p-4">
              <div className="text-xs font-semibold text-[#52526B]">Total Collected Income</div>
              <div className="text-2xl font-extrabold text-[#1E1E2E] mt-1">
                {formatINR(summary.totalCollected)}
              </div>
              <div className="text-xs text-[#7C5DFA] font-semibold mt-1">
                of {formatINR(summary.totalBilled)} billed
              </div>
            </div>
            <div className="rounded-xl bg-[#F8F9FB] border border-[#E5E7EB] p-4">
              <div className="text-xs font-semibold text-[#52526B]">Total Society Expenses</div>
              <div className="text-2xl font-extrabold text-[#1E1E2E] mt-1">
                {formatINR(summary.totalExpenses)}
              </div>
              <div className="text-xs text-[#52526B] mt-1">
                {expenses.length} audited expense entries
              </div>
            </div>
            <div className="rounded-xl bg-[#EDE9FE] border border-[#DDD6FE] p-4">
              <div className="text-xs font-semibold text-[#6D28D9]">Net Reserve Balance</div>
              <div className="text-2xl font-extrabold text-[#1E1E2E] mt-1">
                {formatINR(summary.netBalance)}
              </div>
              <div className="text-xs text-[#6D28D9] font-semibold mt-1">
                Collected minus Expenses
              </div>
            </div>
            <div className="rounded-xl bg-[#1E1E2E] text-white p-4">
              <div className="text-xs font-semibold text-[#DDD6FE]">Outstanding Dues</div>
              <div className="text-2xl font-extrabold text-white mt-1">
                {formatINR(summary.totalPending)}
              </div>
              <div className="text-xs text-[#C4B5FD] mt-1">
                {summary.overdueBillsCount} overdue • {summary.unpaidBillsCount} upcoming
              </div>
            </div>
          </div>

          {/* Monthly Income vs Expense Bars & Category Breakdown */}
          <div className="grid lg:grid-cols-2 gap-6 pt-2">
            <div className="space-y-3">
              <h3 className="text-base font-bold text-[#1E1E2E]">Monthly Income vs. Expenses</h3>
              {summary.monthlyComparison.map((m) => {
                const maxVal = Math.max(m.incomeCollected, m.expenses, m.billedAmount, 1);
                return (
                  <div
                    key={m.label}
                    className="rounded-xl border border-[#E5E7EB] bg-[#FAFAFC] p-3.5 space-y-2"
                  >
                    <div className="flex justify-between text-sm font-bold text-[#1E1E2E]">
                      <span>{m.label}</span>
                      <span className="text-xs text-[#52526B]">
                        Collected {formatINR(m.incomeCollected)} • Spent {formatINR(m.expenses)}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="w-16 font-semibold text-[#6D28D9]">Income</span>
                        <div className="flex-1 h-2.5 bg-[#EDE9FE] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#7C5DFA] rounded-full"
                            style={{ width: `${Math.round((m.incomeCollected / maxVal) * 100)}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="w-16 font-semibold text-[#1E1E2E]">Expense</span>
                        <div className="flex-1 h-2.5 bg-[#E5E7EB] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#1E1E2E] rounded-full"
                            style={{ width: `${Math.round((m.expenses / maxVal) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-[#1E1E2E]">Expense Allocation by Category</h3>
              <div className="rounded-xl border border-[#E5E7EB] bg-[#FAFAFC] p-4 space-y-3">
                {summary.expenseByCategory.map((item) => (
                  <div key={item.category} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold text-[#1E1E2E]">{item.category}</span>
                      <span className="font-bold text-[#1E1E2E]">
                        {formatINR(item.amount)} ({item.percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#EDE9FE] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#7C5DFA] rounded-full"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Maintenance Bills Section */}
      <section className="ue-card p-6 sm:p-8 space-y-5 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#1E1E2E]">
              {isAdmin ? 'All Flats Maintenance Bills' : `Maintenance Bills — Flat ${user?.flatNumber}`}
            </h2>
            <p className="text-sm text-[#52526B]">
              Includes Base Maintenance, Common Amenities, and automatic ₹25/day overdue Late Fee.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['All', 'Unpaid', 'Overdue', 'Paid'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setBillStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-xl text-sm font-semibold ${
                  billStatusFilter === st
                    ? 'bg-[#7C5DFA] text-white'
                    : 'bg-[#F8F9FB] text-[#27273A] hover:bg-[#EDE9FE]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-[#52526B]">Loading maintenance bills...</p>
        ) : filteredBills.length === 0 ? (
          <p className="text-sm text-[#52526B]">No bills found for this filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-xs uppercase tracking-wider text-[#52526B]">
                  <th className="py-3 pr-4">Flat / Resident</th>
                  <th className="py-3 px-4">Billing Period</th>
                  <th className="py-3 px-4">Breakdown</th>
                  <th className="py-3 px-4">Total Payable</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 pl-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] text-sm">
                {filteredBills.map((bill) => (
                  <tr key={bill._id} className="hover:bg-[#FAFAFC]">
                    <td className="py-4 pr-4">
                      <div className="font-bold text-[#1E1E2E]">Flat {bill.flatNumber}</div>
                      <div className="text-xs text-[#52526B]">{bill.residentName}</div>
                    </td>
                    <td className="py-4 px-4 font-semibold text-[#1E1E2E]">
                      {bill.billingLabel}
                    </td>
                    <td className="py-4 px-4 text-xs text-[#52526B]">
                      <div>Base: {formatINR(bill.baseMaintenance)}</div>
                      <div>Amenities: {formatINR(bill.commonAmenities)}</div>
                      {bill.lateFee > 0 && (
                        <div className="font-bold text-[#1E1E2E]">
                          Late Fee ({bill.daysOverdue || ''}d): {formatINR(bill.lateFee)}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 font-extrabold text-[#1E1E2E]">
                      {formatINR(bill.totalAmount)}
                    </td>
                    <td className="py-4 px-4 text-[#52526B]">{formatDate(bill.dueDate)}</td>
                    <td className="py-4 px-4">
                      <StatusBadge value={bill.status} />
                    </td>
                    <td className="py-4 pl-4 text-right">
                      {bill.status === 'Paid' ? (
                        <button
                          type="button"
                          onClick={() => setReceiptBill(bill)}
                          className="ue-btn-secondary text-xs py-2 px-3"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          <span>View Receipt</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPayingBill(bill)}
                          className="ue-btn-primary text-xs py-2 px-3.5"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Pay {formatINR(bill.totalAmount)}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Society Expense Tracker */}
      <section className="ue-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#1E1E2E]">Society Expense Tracker</h2>
            <p className="text-sm text-[#52526B]">
              Transparent ledger of society operational expenses audited by the Management Committee.
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowExpenseForm((p) => !p)}
              className="ue-btn-dark text-sm no-print"
            >
              <Plus className="w-4 h-4" />
              <span>{showExpenseForm ? 'Close Form' : 'Record Expense'}</span>
            </button>
          )}
        </div>

        {isAdmin && showExpenseForm && (
          <form
            onSubmit={handleAddExpense}
            className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FB] p-5 space-y-4 no-print"
          >
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="ue-label">Expense Title</label>
                <input
                  required
                  value={expenseForm.title}
                  onChange={(e) => setExpenseForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g., Security Guard Monthly Payroll"
                  className="ue-input"
                />
              </div>
              <div>
                <label className="ue-label">Category</label>
                <select
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm((p) => ({ ...p, category: e.target.value }))}
                  className="ue-input"
                >
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="ue-label">Amount (INR ₹)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={expenseForm.amount}
                  onChange={(e) => setExpenseForm((p) => ({ ...p, amount: e.target.value }))}
                  placeholder="15000"
                  className="ue-input"
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="ue-label">Vendor / Payee</label>
                <input
                  value={expenseForm.vendor}
                  onChange={(e) => setExpenseForm((p) => ({ ...p, vendor: e.target.value }))}
                  placeholder="Vendor name"
                  className="ue-input"
                />
              </div>
              <div>
                <label className="ue-label">Invoice / Bill No.</label>
                <input
                  value={expenseForm.invoiceNumber}
                  onChange={(e) => setExpenseForm((p) => ({ ...p, invoiceNumber: e.target.value }))}
                  placeholder="INV-2026-01"
                  className="ue-input"
                />
              </div>
              <div>
                <label className="ue-label">Expense Date</label>
                <input
                  type="date"
                  required
                  value={expenseForm.expenseDate}
                  onChange={(e) => setExpenseForm((p) => ({ ...p, expenseDate: e.target.value }))}
                  className="ue-input"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowExpenseForm(false)}
                className="ue-btn-outline text-sm"
              >
                Cancel
              </button>
              <button type="submit" className="ue-btn-primary text-sm">
                Save Expense Entry
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-xs uppercase tracking-wider text-[#52526B]">
                <th className="py-3 pr-4">Expense Item</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Vendor & Invoice</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Amount</th>
                {isAdmin && <th className="py-3 pl-4 text-right no-print">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-sm">
              {expenses.map((exp) => (
                <tr key={exp._id} className="hover:bg-[#FAFAFC]">
                  <td className="py-3.5 pr-4">
                    <div className="font-bold text-[#1E1E2E]">{exp.title}</div>
                    {exp.notes && <div className="text-xs text-[#52526B]">{exp.notes}</div>}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-full bg-[#F3E8FF] text-[#6D28D9] text-xs font-semibold">
                      {exp.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#52526B]">
                    <div>{exp.vendor || '—'}</div>
                    {exp.invoiceNumber && <div>Ref: {exp.invoiceNumber}</div>}
                  </td>
                  <td className="py-3.5 px-4 text-[#52526B]">{formatDate(exp.expenseDate)}</td>
                  <td className="py-3.5 px-4 text-right font-extrabold text-[#1E1E2E]">
                    {formatINR(exp.amount)}
                  </td>
                  {isAdmin && (
                    <td className="py-3.5 pl-4 text-right no-print">
                      <button
                        type="button"
                        onClick={() => handleDeleteExpense(exp._id)}
                        className="p-2 rounded-lg border border-[#E5E7EB] text-[#1E1E2E] hover:bg-[#1E1E2E] hover:text-white transition-colors"
                        aria-label="Delete expense"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Simulated Razorpay / Stripe Payment Gateway Modal */}
      {payingBill && (
        <div className="fixed inset-0 z-50 bg-[#1E1E2E]/60 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="ue-card max-w-lg w-full p-6 sm:p-8 space-y-5 bg-white">
            <div className="flex items-start justify-between border-b border-[#E5E7EB] pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#7C5DFA]">
                  Razorpay / Stripe Secure Checkout (Simulated)
                </span>
                <h3 className="text-xl font-extrabold text-[#1E1E2E] mt-1">
                  Pay Maintenance — Flat {payingBill.flatNumber}
                </h3>
                <p className="text-xs text-[#52526B]">{payingBill.billingLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => setPayingBill(null)}
                className="p-1.5 rounded-lg border border-[#E5E7EB] text-[#1E1E2E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-[#F8F9FB] border border-[#E5E7EB] p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#52526B]">Base Monthly Maintenance</span>
                <span className="font-semibold text-[#1E1E2E]">
                  {formatINR(payingBill.baseMaintenance)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52526B]">Common Amenities & Security</span>
                <span className="font-semibold text-[#1E1E2E]">
                  {formatINR(payingBill.commonAmenities)}
                </span>
              </div>
              {payingBill.lateFee > 0 && (
                <div className="flex justify-between text-[#1E1E2E] font-semibold">
                  <span>Overdue Late Fee</span>
                  <span>{formatINR(payingBill.lateFee)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#E5E7EB] text-base font-extrabold text-[#1E1E2E]">
                <span>Total Payable</span>
                <span className="text-[#7C5DFA]">{formatINR(payingBill.totalAmount)}</span>
              </div>
            </div>

            <div>
              <label className="ue-label">Select Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="ue-input"
              >
                <option value="UPI (Razorpay — GPay / PhonePe)">UPI (Razorpay — GPay / PhonePe)</option>
                <option value="Credit / Debit Card (Stripe)">Credit / Debit Card (Stripe)</option>
                <option value="NetBanking (HDFC / ICICI / SBI)">NetBanking (HDFC / ICICI / SBI)</option>
              </select>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPayingBill(null)}
                className="ue-btn-outline flex-1"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={processingPay}
                onClick={handleConfirmPayment}
                className="ue-btn-primary flex-1"
              >
                <IndianRupee className="w-4 h-4" />
                <span>{processingPay ? 'Processing...' : `Pay ${formatINR(payingBill.totalAmount)}`}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official UrbanEase Payment Receipt Modal */}
      {receiptBill && (
        <div className="fixed inset-0 z-50 bg-[#1E1E2E]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="ue-card max-w-xl w-full p-6 sm:p-8 bg-white space-y-6 print-only-container">
            <div className="flex items-start justify-between border-b border-[#E5E7EB] pb-4">
              <UrbanEaseLogo />
              <div className="text-right">
                <div className="text-xs font-bold uppercase tracking-wider text-[#7C5DFA]">
                  Official Payment Receipt
                </div>
                <div className="text-sm font-bold text-[#1E1E2E]">
                  {receiptBill.receiptNumber || `RCPT-${receiptBill._id.slice(-6).toUpperCase()}`}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm bg-[#F8F9FB] border border-[#E5E7EB] rounded-xl p-4">
              <div>
                <div className="text-xs text-[#52526B]">Society</div>
                <div className="font-bold text-[#1E1E2E]">Greenwood Residency, Hyderabad</div>
              </div>
              <div>
                <div className="text-xs text-[#52526B]">Flat & Resident</div>
                <div className="font-bold text-[#1E1E2E]">
                  Flat {receiptBill.flatNumber} — {receiptBill.residentName}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#52526B]">Transaction ID</div>
                <div className="font-mono font-bold text-[#6D28D9]">
                  {receiptBill.transactionId}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#52526B]">Payment Date & Method</div>
                <div className="font-semibold text-[#1E1E2E]">
                  {formatDateTime(receiptBill.paidAt)}
                </div>
                <div className="text-xs text-[#52526B]">{receiptBill.paymentMethod}</div>
              </div>
            </div>

            <div className="space-y-2 text-sm border border-[#E5E7EB] rounded-xl p-4">
              <div className="font-bold text-[#1E1E2E] pb-2 border-b border-[#E5E7EB]">
                Billing Period: {receiptBill.billingLabel}
              </div>
              <div className="flex justify-between">
                <span className="text-[#52526B]">Base Maintenance</span>
                <span className="font-semibold">{formatINR(receiptBill.baseMaintenance)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52526B]">Common Amenities</span>
                <span className="font-semibold">{formatINR(receiptBill.commonAmenities)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52526B]">Late Fee</span>
                <span className="font-semibold">{formatINR(receiptBill.lateFee || 0)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E5E7EB] text-base font-extrabold text-[#1E1E2E]">
                <span>Total Amount Paid</span>
                <span className="text-[#7C5DFA]">{formatINR(receiptBill.totalAmount)}</span>
              </div>
            </div>

            <div className="text-xs text-[#52526B] text-center">
              Generated digitally by <strong className="text-[#1E1E2E]">UrbanEase — Easy Urban Management</strong>.
            </div>

            <div className="flex justify-end gap-3 no-print">
              <button
                type="button"
                onClick={() => setReceiptBill(null)}
                className="ue-btn-outline"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="ue-btn-primary"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinancePage;
