import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  MessageSquareWarning,
  Vote,
  Bell,
  ArrowRight,
  AlertTriangle,
  ShieldCheck,
  UserCircle,
  Pin,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatINR, formatDate } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';
import UrbanEaseLogo from '../components/UrbanEaseLogo';

const DashboardPage = () => {
  const { user, isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await api.get('/dashboard');
        setData(res.data.dashboard);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard.');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="ue-card p-10 text-center text-[#52526B] font-semibold">
          Loading your UrbanEase Resident Dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="ue-card p-6 sm:p-8 bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <UrbanEaseLogo size="sm" />
            <span className="px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-xs font-bold">
              Greenwood Residency, Hyderabad
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E1E2E] pt-1">
            Welcome, {user?.name}
          </h1>
          <p className="text-base text-[#52526B]">
            Flat <strong className="text-[#1E1E2E]">{user?.flatNumber}</strong> • Block{' '}
            <strong className="text-[#1E1E2E]">{user?.block}</strong> • {user?.residentType} •{' '}
            <StatusBadge value={isAdmin ? 'Admin' : 'Resident'} className="ml-1" />
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/finance" className="ue-btn-primary">
            <IndianRupee className="w-4 h-4" />
            <span>Pay Maintenance</span>
          </Link>
          <Link to="/complaints" className="ue-btn-dark">
            <MessageSquareWarning className="w-4 h-4" />
            <span>Raise Complaint</span>
          </Link>
          {isAdmin && (
            <Link to="/admin" className="ue-btn-secondary">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Governance</span>
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="ue-card p-4 border-[#1E1E2E] bg-[#F8F9FB] text-[#1E1E2E] font-medium">
          {error}
        </div>
      )}

      {/* Pinned Urgent Notices Banner */}
      {data?.pinnedUrgentNotices?.length > 0 && (
        <div className="rounded-2xl bg-[#1E1E2E] text-white p-5 sm:p-6 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#DDD6FE]">
              <AlertTriangle className="w-4 h-4 text-[#C4B5FD]" />
              <span>Pinned Urgent Society Notice</span>
            </div>
            <Link
              to="/notices"
              className="text-xs font-semibold text-[#DDD6FE] hover:text-white inline-flex items-center gap-1"
            >
              <span>All Notices</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {data.pinnedUrgentNotices.map((notice) => (
            <div
              key={notice._id}
              className="bg-[#27273A] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2 font-bold text-base text-white">
                  <Pin className="w-4 h-4 text-[#C4B5FD] shrink-0" />
                  <span>{notice.title}</span>
                </div>
                <p className="text-sm text-[#DDD6FE] mt-1 line-clamp-2">{notice.content}</p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#7C5DFA] text-white shrink-0 self-start sm:self-center">
                {notice.category}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* 3 Primary Metric Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="ue-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#52526B]">
                Pending Maintenance Dues
              </span>
              <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#7C5DFA] flex items-center justify-center">
                <IndianRupee className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-[#1E1E2E] mt-3">
              {formatINR(data?.pendingDuesAmount || 0)}
            </div>
            <p className="text-sm text-[#52526B] mt-1">
              {data?.pendingBillsCount > 0
                ? `${data.pendingBillsCount} pending bill(s) for Flat ${user?.flatNumber}`
                : `All maintenance dues cleared for Flat ${user?.flatNumber}`}
            </p>
          </div>
          <Link
            to="/finance"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#7C5DFA] hover:text-[#6D28D9]"
          >
            <span>{data?.pendingBillsCount > 0 ? 'Pay Now & View Receipts' : 'View Billing & Transparency'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="ue-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#52526B]">Active Complaints</span>
              <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#7C5DFA] flex items-center justify-center">
                <MessageSquareWarning className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-[#1E1E2E] mt-3">
              {data?.activeFlatComplaintsCount ?? 0}
            </div>
            <p className="text-sm text-[#52526B] mt-1">
              Flat {user?.flatNumber} open/in-progress • {data?.societyActiveComplaintsCount ?? 0}{' '}
              society-wide
            </p>
          </div>
          <Link
            to="/complaints"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#7C5DFA] hover:text-[#6D28D9]"
          >
            <span>Track or Raise Complaint</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="ue-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#52526B]">Open Polls</span>
              <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#7C5DFA] flex items-center justify-center">
                <Vote className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-[#1E1E2E] mt-3">
              {data?.openPollsCount ?? 0}
            </div>
            <p className="text-sm text-[#52526B] mt-1">
              {data?.awaitingVoteCount > 0
                ? `${data.awaitingVoteCount} active poll(s) awaiting Flat ${user?.flatNumber}'s vote`
                : `Flat ${user?.flatNumber} is up to date on all polls`}
            </p>
          </div>
          <Link
            to="/voting"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#7C5DFA] hover:text-[#6D28D9]"
          >
            <span>Cast Flat Vote & Results</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div>
        <h2 className="text-xl font-bold text-[#1E1E2E] mb-4">Quick Navigation</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { to: '/complaints', title: 'Complaints', sub: 'Report & track repairs', icon: MessageSquareWarning },
            { to: '/voting', title: 'Online Voting', sub: '1-vote-per-flat polls', icon: Vote },
            { to: '/finance', title: 'Finance & Bills', sub: 'Receipts & expenses', icon: IndianRupee },
            { to: '/notices', title: 'Notice Board', sub: 'Circulars & alerts', icon: Bell },
            { to: '/profile', title: 'My Profile', sub: 'Phone & password', icon: UserCircle },
          ].map(({ to, title, sub, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="ue-card p-4 hover:border-[#7C5DFA] transition-colors flex items-center gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F3E8FF] text-[#7C5DFA] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-[#1E1E2E]">{title}</div>
                <div className="text-xs text-[#52526B]">{sub}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Activity Split */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="ue-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#1E1E2E]">Recent Flat Complaints</h2>
            <Link to="/complaints" className="text-sm font-semibold text-[#7C5DFA]">
              View All
            </Link>
          </div>
          {data?.recentComplaints?.length ? (
            <div className="space-y-3">
              {data.recentComplaints.map((c) => (
                <div
                  key={c._id}
                  className="p-4 rounded-xl bg-[#F8F9FB] border border-[#E5E7EB] flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="font-semibold text-[#1E1E2E]">{c.title}</div>
                    <div className="text-xs text-[#52526B] mt-1">
                      {c.category} • {formatDate(c.createdAt)}
                      {c.assignedStaff ? ` • Staff: ${c.assignedStaff}` : ''}
                    </div>
                  </div>
                  <StatusBadge value={c.status} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#52526B]">No complaints logged for your flat yet.</p>
          )}
        </div>

        <div className="ue-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#1E1E2E]">Latest Society Notices</h2>
            <Link to="/notices" className="text-sm font-semibold text-[#7C5DFA]">
              Notice Board
            </Link>
          </div>
          {data?.recentNotices?.length ? (
            <div className="space-y-3">
              {data.recentNotices.map((n) => (
                <div
                  key={n._id}
                  className="p-4 rounded-xl bg-[#F8F9FB] border border-[#E5E7EB] flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="font-semibold text-[#1E1E2E]">{n.title}</div>
                    <div className="text-xs text-[#52526B] mt-1">{formatDate(n.createdAt)}</div>
                  </div>
                  <StatusBadge value={n.category} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#52526B]">No recent notices.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
