import { useEffect, useState } from 'react';
import {
  Bell,
  Plus,
  Trash2,
  Paperclip,
  MailCheck,
  Pin,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

const NOTICE_CATEGORIES = ['Emergency', 'Events', 'Meeting', 'General'];

const NoticesPage = () => {
  const { isAdmin } = useAuth();
  const [notices, setNotices] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'General',
    isPinned: false,
    attachmentUrl: '',
    attachmentLabel: '',
    notifyAlertSent: true,
  });

  const [bannerMsg, setBannerMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchNotices = async () => {
    setLoading(true);
    try {
      const params = categoryFilter !== 'All' ? { category: categoryFilter } : {};
      const { data } = await api.get('/notices', { params });
      setNotices(data.notices);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to load notices.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, [categoryFilter]);

  const handleCreateNotice = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setBannerMsg('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/notices', form);
      setNotices((prev) => [data.notice, ...prev]);
      setBannerMsg(
        form.notifyAlertSent
          ? `Notice published and simulated Email/SMS alert dispatched to ${data.notice.notifiedFlatsCount} approved flats.`
          : 'Notice published to the society board.'
      );
      setShowCreate(false);
      setForm({
        title: '',
        content: '',
        category: 'General',
        isPinned: false,
        attachmentUrl: '',
        attachmentLabel: '',
        notifyAlertSent: true,
      });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to publish notice.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteNotice = async (id) => {
    setErrorMsg('');
    try {
      await api.delete(`/notices/${id}`);
      setNotices((prev) => prev.filter((n) => n._id !== id));
      setBannerMsg('Notice deleted from board.');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to delete notice.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#7C5DFA]">
            UrbanEase — Easy Urban Management
          </p>
          <h1 className="text-3xl font-extrabold text-[#1E1E2E]">Digital Notice Board</h1>
          <p className="text-sm text-[#52526B] mt-1">
            Official announcements, circulars, and PDF documents for Greenwood Residency, Hyderabad.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowCreate((p) => !p)}
            className="ue-btn-primary shrink-0"
          >
            <Plus className="w-5 h-5" />
            <span>{showCreate ? 'Close Form' : 'Post New Notice'}</span>
          </button>
        )}
      </div>

      {bannerMsg && (
        <div className="ue-card p-4 bg-[#EDE9FE] border-[#DDD6FE] text-[#6D28D9] font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{bannerMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="ue-card p-4 bg-[#F8F9FB] border-[#1E1E2E] text-[#1E1E2E] font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Admin Notice Creation Form */}
      {isAdmin && showCreate && (
        <div className="ue-card p-6 sm:p-8 bg-white">
          <h2 className="text-xl font-bold text-[#1E1E2E] mb-4">Publish Society Notice (Admin)</h2>
          <form onSubmit={handleCreateNotice} className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="ue-label">Notice Headline</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g., Annual Fire Drill & Safety Inspection"
                  className="ue-input"
                />
              </div>
              <div>
                <label className="ue-label">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="ue-input"
                >
                  {NOTICE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="ue-label">Announcement Content</label>
              <textarea
                required
                rows={3}
                value={form.content}
                onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                placeholder="Write complete announcement details for residents..."
                className="ue-input"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="ue-label">PDF / Document Attachment URL (Optional)</label>
                <input
                  type="url"
                  value={form.attachmentUrl}
                  onChange={(e) => setForm((p) => ({ ...p, attachmentUrl: e.target.value }))}
                  placeholder="https://example.com/circular.pdf"
                  className="ue-input"
                />
              </div>
              <div>
                <label className="ue-label">Attachment Label (Optional)</label>
                <input
                  value={form.attachmentLabel}
                  onChange={(e) => setForm((p) => ({ ...p, attachmentLabel: e.target.value }))}
                  placeholder="e.g., Society Circular PDF"
                  className="ue-input"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E1E2E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPinned}
                  onChange={(e) => setForm((p) => ({ ...p, isPinned: e.target.checked }))}
                  className="w-4 h-4 accent-[#7C5DFA]"
                />
                <span>Pin as Urgent Banner on Resident Dashboard</span>
              </label>

              <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E1E2E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.notifyAlertSent}
                  onChange={(e) => setForm((p) => ({ ...p, notifyAlertSent: e.target.checked }))}
                  className="w-4 h-4 accent-[#7C5DFA]"
                />
                <span>Send Simulated Email & SMS Alert to Residents</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowCreate(false)} className="ue-btn-outline">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="ue-btn-primary">
                {submitting ? 'Publishing...' : 'Publish Notice'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Category Filter Bar */}
      <div className="ue-card p-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E1E2E] mr-2">
          <Bell className="w-4 h-4 text-[#7C5DFA]" />
          Filter Category:
        </span>
        {['All', ...NOTICE_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-1.5 rounded-xl text-sm font-semibold transition-colors ${
              categoryFilter === cat
                ? 'bg-[#7C5DFA] text-white'
                : 'bg-[#F8F9FB] text-[#27273A] hover:bg-[#EDE9FE] hover:text-[#6D28D9]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Notices Feed */}
      {loading ? (
        <div className="ue-card p-10 text-center text-[#52526B]">Loading notices...</div>
      ) : notices.length === 0 ? (
        <div className="ue-card p-10 text-center text-[#52526B]">
          No notices found under this category.
        </div>
      ) : (
        <div className="space-y-4">
          {notices.map((notice) => (
            <article
              key={notice._id}
              className={`ue-card p-6 space-y-4 ${
                notice.isPinned || notice.category === 'Emergency'
                  ? 'border-[#1E1E2E] bg-white'
                  : 'bg-white'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusBadge value={notice.category} />
                    {notice.isPinned && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-xs font-bold">
                        <Pin className="w-3.5 h-3.5" />
                        Pinned Notice
                      </span>
                    )}
                    {notice.notifyAlertSent && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8F9FB] border border-[#E5E7EB] text-[#27273A] text-xs font-semibold">
                        <MailCheck className="w-3.5 h-3.5 text-[#7C5DFA]" />
                        Email & SMS Alert Sent ({notice.notifiedFlatsCount || 'All'} Flats)
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl font-bold text-[#1E1E2E]">{notice.title}</h2>
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleDeleteNotice(notice._id)}
                    className="p-2 rounded-xl border border-[#E5E7EB] text-[#1E1E2E] hover:bg-[#1E1E2E] hover:text-white transition-colors self-start"
                    aria-label="Delete notice"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <p className="text-base text-[#3F3F52] leading-relaxed whitespace-pre-line">
                {notice.content}
              </p>

              <div className="pt-3 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3 text-xs text-[#52526B]">
                <span>
                  Posted by <strong className="text-[#1E1E2E]">{notice.postedBy?.name || 'Society Admin'}</strong>{' '}
                  • {formatDateTime(notice.createdAt)}
                </span>

                {notice.attachmentUrl && (
                  <a
                    href={notice.attachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#EDE9FE] text-[#6D28D9] font-bold hover:bg-[#DDD6FE] transition-colors"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>{notice.attachmentLabel || 'View Attached Document'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default NoticesPage;
