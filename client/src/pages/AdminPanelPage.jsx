import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  UserCheck,
  UserX,
  FilePlus2,
  Printer,
  Search,
  CheckCircle2,
  Activity,
} from 'lucide-react';
import api from '../api/axios';
import { formatINR } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';
import UrbanEaseLogo from '../components/UrbanEaseLogo';

const AdminPanelPage = () => {
  const [residents, setResidents] = useState([]);
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const now = new Date();
  const [billConfig, setBillConfig] = useState({
    billingMonth: now.getMonth() + 1,
    billingYear: now.getFullYear(),
    baseMaintenance: 3200,
    commonAmenities: 800,
    lateFeePerDay: 25,
    dueDate: new Date(now.getFullYear(), now.getMonth(), 15).toISOString().split('T')[0],
  });
  const [generatingBills, setGeneratingBills] = useState(false);

  const [bannerMsg, setBannerMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [resRes, kpiRes] = await Promise.all([
        api.get('/admin/residents'),
        api.get('/admin/kpis'),
      ]);
      setResidents(resRes.data.residents);
      setKpis(kpiRes.data.kpis);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to load Admin Governance data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleResidentDecision = async (id, status) => {
    setErrorMsg('');
    setBannerMsg('');
    try {
      const { data } = await api.patch(`/admin/residents/${id}/status`, { status });
      setBannerMsg(data.message);
      loadAdminData();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update resident status.');
    }
  };

  const handleGenerateBills = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setBannerMsg('');
    setGeneratingBills(true);
    try {
      const { data } = await api.post('/admin/bills/generate', billConfig);
      setBannerMsg(data.message);
      loadAdminData();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to generate monthly bills.');
    } finally {
      setGeneratingBills(false);
    }
  };

  const pendingResidents = residents.filter((r) => r.status === 'pending');

  const filteredDirectory = residents.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.flatNumber.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="ue-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print-only-container">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <UrbanEaseLogo size="sm" />
            <span className="px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-xs font-bold">
              Society Admin Governance
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#1E1E2E]">
            Admin Governance & Society KPIs
          </h1>
          <p className="text-sm text-[#52526B]">
            Approve resident registrations, generate society-wide maintenance bills, and monitor
            real-time governance metrics for Greenwood Residency, Hyderabad.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="ue-btn-outline shrink-0 no-print"
        >
          <Printer className="w-4 h-4 text-[#7C5DFA]" />
          <span>Print KPI Report</span>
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

      {/* Live Society KPIs Dashboard */}
      {kpis && (
        <section className="space-y-4 print-only-container">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#7C5DFA]" />
            <h2 className="text-2xl font-bold text-[#1E1E2E]">Live Society KPIs Dashboard</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="ue-card p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#52526B]">
                Complaint Resolution Rate
              </div>
              <div className="text-3xl font-extrabold text-[#1E1E2E]">
                {kpis.complaintResolutionRate}%
              </div>
              <div className="w-full h-2.5 bg-[#EDE9FE] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#7C5DFA] rounded-full"
                  style={{ width: `${kpis.complaintResolutionRate}%` }}
                />
              </div>
              <p className="text-xs text-[#52526B]">
                {kpis.resolvedComplaints} of {kpis.totalComplaints} resolved • Avg Rating:{' '}
                {kpis.avgComplaintRating || 'N/A'}/5
              </p>
            </div>

            <div className="ue-card p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#52526B]">
                Maintenance Fee Collection
              </div>
              <div className="text-3xl font-extrabold text-[#1E1E2E]">
                {kpis.feeCollectionRate}%
              </div>
              <div className="w-full h-2.5 bg-[#EDE9FE] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#7C5DFA] rounded-full"
                  style={{ width: `${kpis.feeCollectionRate}%` }}
                />
              </div>
              <p className="text-xs text-[#52526B]">
                {formatINR(kpis.totalCollected)} collected of {formatINR(kpis.totalBilled)}
              </p>
            </div>

            <div className="ue-card p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#52526B]">
                Voting Participation Rate
              </div>
              <div className="text-3xl font-extrabold text-[#1E1E2E]">
                {kpis.votingParticipationRate}%
              </div>
              <div className="w-full h-2.5 bg-[#EDE9FE] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#7C5DFA] rounded-full"
                  style={{ width: `${kpis.votingParticipationRate}%` }}
                />
              </div>
              <p className="text-xs text-[#52526B]">
                Across {kpis.totalPolls} polls • {kpis.approvedFlatsCount} approved flats
              </p>
            </div>

            <div className="ue-card p-5 bg-[#1E1E2E] text-white space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#DDD6FE]">
                Engagement & Transparency Score
              </div>
              <div className="text-3xl font-extrabold text-white">
                {kpis.engagementTransparencyScore}%
              </div>
              <div className="w-full h-2.5 bg-[#27273A] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#8B5CF6] rounded-full"
                  style={{ width: `${kpis.engagementTransparencyScore}%` }}
                />
              </div>
              <p className="text-xs text-[#C4B5FD]">
                {kpis.totalExpensesLogged} expenses audited • {kpis.pendingRegistrations} pending
                approvals
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Pending Resident Approvals */}
      <section className="ue-card p-6 sm:p-8 space-y-4 no-print">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#1E1E2E]">
              Pending Resident Registrations ({pendingResidents.length})
            </h2>
            <p className="text-sm text-[#52526B]">
              Verify flat ownership/tenancy before granting society portal access.
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-[#52526B]">Loading pending registrations...</p>
        ) : pendingResidents.length === 0 ? (
          <div className="rounded-xl bg-[#F8F9FB] border border-[#E5E7EB] p-4 text-sm text-[#52526B]">
            All resident registrations have been reviewed. No pending requests.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {pendingResidents.map((res) => (
              <div
                key={res._id}
                className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FB] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#1E1E2E]">{res.name}</span>
                    <StatusBadge value={res.status} />
                  </div>
                  <div className="text-xs text-[#52526B]">
                    Flat <strong className="text-[#1E1E2E]">{res.flatNumber}</strong> (Block{' '}
                    {res.block}) • {res.residentType}
                  </div>
                  <div className="text-xs text-[#52526B]">
                    {res.email} • {res.phone}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleResidentDecision(res._id, 'approved')}
                    className="ue-btn-primary text-xs py-2 px-3"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResidentDecision(res._id, 'rejected')}
                    className="ue-btn-dark text-xs py-2 px-3"
                  >
                    <UserX className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* One-Click Monthly Maintenance Bill Generation */}
      <section className="ue-card p-6 sm:p-8 space-y-5 no-print">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#7C5DFA] flex items-center justify-center">
            <FilePlus2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#1E1E2E]">
              One-Click Monthly Maintenance Bill Generation
            </h2>
            <p className="text-sm text-[#52526B]">
              Generate maintenance invoices for all approved flats in one click (existing bills for
              the same month are safely skipped).
            </p>
          </div>
        </div>

        <form onSubmit={handleGenerateBills} className="grid sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
          <div>
            <label className="ue-label">Month (1–12)</label>
            <input
              type="number"
              min={1}
              max={12}
              required
              value={billConfig.billingMonth}
              onChange={(e) => setBillConfig((p) => ({ ...p, billingMonth: Number(e.target.value) }))}
              className="ue-input"
            />
          </div>
          <div>
            <label className="ue-label">Year</label>
            <input
              type="number"
              min={2024}
              max={2035}
              required
              value={billConfig.billingYear}
              onChange={(e) => setBillConfig((p) => ({ ...p, billingYear: Number(e.target.value) }))}
              className="ue-input"
            />
          </div>
          <div>
            <label className="ue-label">Base (₹)</label>
            <input
              type="number"
              min={0}
              required
              value={billConfig.baseMaintenance}
              onChange={(e) =>
                setBillConfig((p) => ({ ...p, baseMaintenance: Number(e.target.value) }))
              }
              className="ue-input"
            />
          </div>
          <div>
            <label className="ue-label">Amenities (₹)</label>
            <input
              type="number"
              min={0}
              required
              value={billConfig.commonAmenities}
              onChange={(e) =>
                setBillConfig((p) => ({ ...p, commonAmenities: Number(e.target.value) }))
              }
              className="ue-input"
            />
          </div>
          <div>
            <label className="ue-label">Due Date</label>
            <input
              type="date"
              required
              value={billConfig.dueDate}
              onChange={(e) => setBillConfig((p) => ({ ...p, dueDate: e.target.value }))}
              className="ue-input"
            />
          </div>
          <div>
            <button type="submit" disabled={generatingBills} className="ue-btn-primary w-full py-2.5">
              <ShieldCheck className="w-4 h-4" />
              <span>{generatingBills ? 'Generating...' : 'Generate Bills'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Resident Database & Flat Directory */}
      <section className="ue-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#1E1E2E]">Resident Database & Flat Directory</h2>
            <p className="text-sm text-[#52526B]">
              Complete directory of Flats A-101 to B-304 with contact details and dues status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 no-print">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-3" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search flat or name..."
                className="ue-input pl-9 py-2 text-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="ue-input py-2 text-sm w-auto"
            >
              <option value="All">All Statuses</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-xs uppercase tracking-wider text-[#52526B]">
                <th className="py-3 pr-4">Flat & Block</th>
                <th className="py-3 px-4">Resident Name</th>
                <th className="py-3 px-4">Contact Info</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4">Payment Status</th>
                <th className="py-3 pl-4 text-right">Pending Dues</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-sm">
              {filteredDirectory.map((res) => (
                <tr key={res._id} className="hover:bg-[#FAFAFC]">
                  <td className="py-3.5 pr-4">
                    <div className="font-bold text-[#1E1E2E]">Flat {res.flatNumber}</div>
                    <div className="text-xs text-[#52526B]">
                      Block {res.block} • {res.residentType}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-[#1E1E2E]">{res.name}</div>
                    <div className="text-xs text-[#7C5DFA] font-semibold uppercase">{res.role}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#52526B]">
                    <div>{res.phone}</div>
                    <div>{res.email}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge value={res.status} />
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge value={res.paymentStatus} />
                  </td>
                  <td className="py-3.5 pl-4 text-right font-bold text-[#1E1E2E]">
                    {formatINR(res.pendingAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminPanelPage;
