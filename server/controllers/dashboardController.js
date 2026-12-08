import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  MessageSquareWarning,
  Vote,
  Bell,
  ShieldCheck,
  ArrowRight,
  Building2,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

const CARD_IMAGES = {
  banner:
    'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80',
  finance:
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=80',
  complaints:
    'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80',
  voting:
    'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=800&q=80',
  notices:
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
};

const formatINR = (num) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(num || 0));

const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await api.get('/dashboard');
        if (active) {
          setData(res.data?.dashboard || null);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load dashboard summary.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F3F4F6] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
          <div className="h-36 bg-white rounded-xl border border-slate-200" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-56 bg-white rounded-xl border border-slate-200" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F3F4F6] py-12 px-4">
        <div className="max-w-xl mx-auto bg-white border border-rose-200 rounded-xl p-6 text-center shadow-sm">
          <AlertTriangle className="w-8 h-8 text-rose-600 mx-auto mb-2" />
          <h2 className="text-lg font-bold text-slate-900">Dashboard Load Failed</h2>
          <p className="text-sm text-slate-600 mt-1">{error}</p>
        </div>
      </div>
    );
  }

  const d = data || {};
  const pinnedNotices = d.pinnedUrgentNotices || [];
  const recentNotices = d.recentNotices || [];
  const recentComplaints = d.recentComplaints || [];

  const statCards = [
    {
      title: 'Pending Maintenance Dues',
      value: formatINR(d.pendingDuesAmount),
      sub:
        d.pendingBillsCount > 0
          ? `${d.pendingBillsCount} pending bill${d.pendingBillsCount > 1 ? 's' : ''} for Flat ${user?.flatNumber || ''}`
          : `All maintenance dues cleared for Flat ${user?.flatNumber || ''}`,
      icon: IndianRupee,
      to: '/finance',
      linkLabel: 'View Billing & Transparency',
      image: CARD_IMAGES.finance,
      accent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      title: isAdmin ? 'Society Active Complaints' : 'Active Complaints',
      value: isAdmin ? d.societyActiveComplaintsCount ?? 0 : d.activeFlatComplaintsCount ?? 0,
      sub: isAdmin
        ? `Flat ${user?.flatNumber || ''} open/in-progress • ${d.societyActiveComplaintsCount ?? 0} society-wide`
        : `Flat ${user?.flatNumber || ''} open/in-progress • ${d.societyActiveComplaintsCount ?? 0} society-wide`,
      icon: MessageSquareWarning,
      to: '/complaints',
      linkLabel: 'Track or Raise Complaint',
      image: CARD_IMAGES.complaints,
      accent: 'bg-sky-50 text-sky-700 border-sky-200',
    },
    {
      title: 'Open Polls',
      value: d.openPollsCount ?? 0,
      sub:
        d.awaitingVoteCount > 0
          ? `${d.awaitingVoteCount} active poll(s) awaiting Flat ${user?.flatNumber || ''}'s vote`
          : `Flat ${user?.flatNumber || ''} is up to date on all polls`,
      icon: Vote,
      to: '/voting',
      linkLabel: 'Cast Flat Vote & Results',
      image: CARD_IMAGES.voting,
      accent: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
    {
      title: 'Recent Notices',
      value: recentNotices.length,
      sub:
        pinnedNotices.length > 0
          ? `${pinnedNotices.length} pinned / urgent circular${pinnedNotices.length > 1 ? 's' : ''}`
          : 'Latest society circulars & updates',
      icon: Bell,
      to: '/notices',
      linkLabel: 'Open Notice Board',
      image: CARD_IMAGES.notices,
      accent: 'bg-amber-50 text-amber-700 border-amber-200',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#1E293B] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Welcome Card with Side Image */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-6 sm:p-7 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                  <Building2 className="w-3.5 h-3.5 text-sky-700" />
                  <span>UrbanEase • Easy Urban Management</span>
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                  Greenwood Residency, Hyderabad
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                Welcome, {user?.name || 'Member'}
              </h1>

              <p className="text-sm text-[#64748B]">
                Flat <strong className="text-[#1E293B]">{user?.flatNumber || '—'}</strong> • Block{' '}
                <strong className="text-[#1E293B]">{user?.block || '—'}</strong> •{' '}
                {user?.residentType || 'Resident'} •{' '}
                <span className="font-semibold text-[#1E293B] capitalize">
                  {isAdmin ? 'Admin' : 'Resident'}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/finance"
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
              >
                <IndianRupee className="w-4 h-4" />
                <span>Pay Maintenance</span>
              </Link>
              <Link
                to="/complaints"
                className="inline-flex items-center gap-2 rounded-lg bg-white border border-slate-300 px-4 py-2.5 text-sm font-semibold text-[#1E293B] hover:bg-slate-50 transition"
              >
                <MessageSquareWarning className="w-4 h-4 text-sky-700" />
                <span>Raise Complaint</span>
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 border border-indigo-200 px-4 py-2.5 text-sm font-semibold text-indigo-800 hover:bg-indigo-100 transition"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Governance</span>
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 h-44 lg:h-auto bg-slate-100 overflow-hidden">
            <img
              src={CARD_IMAGES.banner}
              alt="Greenwood Residency community"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Pinned Urgent Society Notice */}
        {pinnedNotices.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-9 p-5 sm:p-6 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Pinned Urgent Society Notice</span>
                </div>
                <h2 className="text-lg font-bold text-[#0F172A] mt-1.5">
                  {pinnedNotices[0].title}
                </h2>
                <p className="text-sm text-[#64748B] mt-1 leading-relaxed">
                  {pinnedNotices[0].description || pinnedNotices[0].content}
                </p>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                  {pinnedNotices[0].category || 'Emergency'}
                </span>
                <Link
                  to="/notices"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#1E293B] hover:text-blue-700"
                >
                  <span>All Notices</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="md:col-span-3 h-36 md:h-auto bg-slate-100 overflow-hidden">
              <img
                src={CARD_IMAGES.notices}
                alt="Society notice"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}

        {/* 4 Summary Cards WITH Images */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white rounded-xl border border-slate-200/90 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="h-32 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                        {card.title}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${card.accent}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                    </div>

                    <div className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                      {card.value}
                    </div>
                    <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">{card.sub}</p>
                  </div>
                </div>

                <Link
                  to={card.to}
                  className="px-5 py-3 border-t border-slate-100 inline-flex items-center justify-between text-xs font-bold text-[#2563EB] hover:bg-slate-50 transition"
                >
                  <span>{card.linkLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Lower Two-Column Activity Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Complaints */}
          <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Recent Complaints</h2>
                <p className="text-xs text-[#64748B]">Latest tickets for Flat {user?.flatNumber || '—'}</p>
              </div>
              <Link
                to="/complaints"
                className="text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentComplaints.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#64748B] flex flex-col items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                <span>No recent complaints logged for your flat.</span>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 mt-2">
                {recentComplaints.map((c) => (
                  <div key={c._id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1E293B] truncate">{c.title}</p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {c.category} • Flat {c.flatNumber}
                      </p>
                    </div>
                    {StatusBadge ? (
                      <StatusBadge status={c.status} />
                    ) : (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                        {c.status}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Latest Society Notices */}
          <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Latest Society Notices</h2>
                <p className="text-xs text-[#64748B]">Community circulars & announcements</p>
              </div>
              <Link
                to="/notices"
                className="text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentNotices.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#64748B] flex flex-col items-center gap-2">
                <Sparkles className="w-6 h-6 text-indigo-600" />
                <span>No notices posted yet.</span>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 mt-2">
                {recentNotices.map((n) => (
                  <div key={n._id} className="py-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#1E293B] truncate">{n.title}</p>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                        {n.category || 'General'}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] mt-1 line-clamp-1">
                      {n.description || n.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;