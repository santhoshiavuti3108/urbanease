import { useEffect, useState } from 'react';
import {
  Plus,
  Star,
  UserCheck,
  Image as ImageIcon,
  CheckCircle2,
  Filter,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

const CATEGORIES = ['Plumbing', 'Electrical', 'Security', 'Cleaning', 'Lift/Common Area'];
const STAFF_PRESETS = [
  'Ramesh - Plumber',
  'Suresh - Electrician',
  'Mahesh - Security',
  'Lakshmi - Housekeeping',
  'Venkatesh - Lift Technician',
];

const ComplaintsPage = () => {
  const { user, isAdmin } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [scope, setScope] = useState('all');

  const [showCreate, setShowCreate] = useState(false);
  const [newForm, setNewForm] = useState({
    title: '',
    category: 'Plumbing',
    description: '',
    imageUrl: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [bannerMsg, setBannerMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Admin edit map: { [id]: { status, assignedStaff, adminNotes } }
  const [adminEdits, setAdminEdits] = useState({});
  // Feedback map: { [id]: { rating, feedbackComment } }
  const [feedbackDrafts, setFeedbackDrafts] = useState({});

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      if (categoryFilter !== 'All') params.category = categoryFilter;
      if (scope === 'mine') params.scope = 'mine';

      const { data } = await api.get('/complaints', { params });
      setComplaints(data.complaints);

      const initialEdits = {};
      data.complaints.forEach((c) => {
        initialEdits[c._id] = {
          status: c.status,
          assignedStaff: c.assignedStaff || '',
          adminNotes: c.adminNotes || '',
        };
      });
      setAdminEdits(initialEdits);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to load complaints.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [statusFilter, categoryFilter, scope]);

  const handleCreateComplaint = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setBannerMsg('');
    setSubmitting(true);
    try {
      await api.post('/complaints', newForm);
      setBannerMsg('Complaint registered! You can track status updates in real time below.');
      setNewForm({ title: '', category: 'Plumbing', description: '', imageUrl: '' });
      setShowCreate(false);
      fetchComplaints();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminUpdate = async (id) => {
    setErrorMsg('');
    setBannerMsg('');
    try {
      const draft = adminEdits[id];
      const { data } = await api.put(`/complaints/${id}/admin`, draft);
      setComplaints((prev) => prev.map((c) => (c._id === id ? data.complaint : c)));
      setBannerMsg('Complaint assignment and status updated.');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update complaint.');
    }
  };

  const handleFeedbackSubmit = async (id) => {
    setErrorMsg('');
    setBannerMsg('');
    const draft = feedbackDrafts[id] || { rating: 5, feedbackComment: '' };
    if (!draft.rating) {
      setErrorMsg('Please select a 1–5 star rating.');
      return;
    }
    try {
      const { data } = await api.post(`/complaints/${id}/feedback`, draft);
      setComplaints((prev) => prev.map((c) => (c._id === id ? data.complaint : c)));
      setBannerMsg('Thank you! Your resolution rating and feedback have been recorded.');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit feedback.');
    }
  };

  const stepsOrder = ['Open', 'In Progress', 'Resolved'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#7C5DFA]">
            UrbanEase — Easy Urban Management
          </p>
          <h1 className="text-3xl font-extrabold text-[#1E1E2E]">Complaint Management System</h1>
          <p className="text-sm text-[#52526B] mt-1">
            Raise maintenance tickets, track live resolution workflow, and rate completed repairs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="ue-btn-primary shrink-0"
        >
          <Plus className="w-5 h-5" />
          <span>{showCreate ? 'Close Form' : 'Raise New Complaint'}</span>
        </button>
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

      {/* Raise Complaint Form */}
      {showCreate && (
        <div className="ue-card p-6 sm:p-8 bg-white">
          <h2 className="text-xl font-bold text-[#1E1E2E] mb-4">
            Submit a Complaint for Flat {user?.flatNumber}
          </h2>
          <form onSubmit={handleCreateComplaint} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="ue-label">Issue Title</label>
                <input
                  required
                  value={newForm.title}
                  onChange={(e) => setNewForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g., Bathroom tap leaking continuously"
                  className="ue-input"
                />
              </div>
              <div>
                <label className="ue-label">Category</label>
                <select
                  value={newForm.category}
                  onChange={(e) => setNewForm((p) => ({ ...p, category: e.target.value }))}
                  className="ue-input"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="ue-label">Detailed Description</label>
              <textarea
                required
                rows={3}
                value={newForm.description}
                onChange={(e) => setNewForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe the exact location and issue details..."
                className="ue-input"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4 items-start">
              <div>
                <label className="ue-label">Supporting Image URL (Optional)</label>
                <input
                  type="url"
                  value={newForm.imageUrl}
                  onChange={(e) => setNewForm((p) => ({ ...p, imageUrl: e.target.value }))}
                  placeholder="https://images.unsplash.com/..."
                  className="ue-input"
                />
                <p className="text-xs text-[#52526B] mt-1">
                  Paste an image link to attach visual proof for the maintenance technician.
                </p>
              </div>
              {newForm.imageUrl && (
                <div className="border border-[#E5E7EB] rounded-xl p-2 bg-[#F8F9FB]">
                  <div className="text-xs font-semibold text-[#52526B] mb-1.5 flex items-center gap-1">
                    <ImageIcon className="w-3.5 h-3.5 text-[#7C5DFA]" />
                    <span>Live Image Preview</span>
                  </div>
                  <img
                    src={newForm.imageUrl}
                    alt="Complaint attachment preview"
                    className="w-full h-32 object-cover rounded-lg border border-[#E5E7EB]"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="ue-btn-outline"
              >
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="ue-btn-primary">
                {submitting ? 'Submitting...' : 'Submit Complaint'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="ue-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E1E2E] mr-2">
            <Filter className="w-4 h-4 text-[#7C5DFA]" />
            Status:
          </span>
          {['All', 'Open', 'In Progress', 'Resolved'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-sm font-semibold transition-colors ${
                statusFilter === st
                  ? 'bg-[#7C5DFA] text-white'
                  : 'bg-[#F8F9FB] text-[#27273A] hover:bg-[#EDE9FE] hover:text-[#6D28D9]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="ue-input py-1.5 text-sm w-auto"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-xl border border-[#E5E7EB] p-1 bg-[#F8F9FB]">
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`px-3 py-1 rounded-lg text-xs font-bold ${
                scope === 'all' ? 'bg-[#1E1E2E] text-white' : 'text-[#52526B]'
              }`}
            >
              All Society
            </button>
            <button
              type="button"
              onClick={() => setScope('mine')}
              className={`px-3 py-1 rounded-lg text-xs font-bold ${
                scope === 'mine' ? 'bg-[#1E1E2E] text-white' : 'text-[#52526B]'
              }`}
            >
              My Flat ({user?.flatNumber})
            </button>
          </div>
        </div>
      </div>

      {/* Complaints List */}
      {loading ? (
        <div className="ue-card p-10 text-center text-[#52526B] font-semibold">
          Loading complaints...
        </div>
      ) : complaints.length === 0 ? (
        <div className="ue-card p-10 text-center text-[#52526B]">
          No complaints match the selected filters.
        </div>
      ) : (
        <div className="space-y-5">
          {complaints.map((c) => {
            const activeStepIndex = stepsOrder.indexOf(c.status);
            const canSubmitFeedback =
              c.status === 'Resolved' &&
              !c.rating &&
              (c.flatNumber === user?.flatNumber || c.raisedBy?._id === user?._id);
            const draftFeedback = feedbackDrafts[c._id] || { rating: 5, feedbackComment: '' };
            const adminDraft = adminEdits[c._id] || {
              status: c.status,
              assignedStaff: c.assignedStaff || '',
              adminNotes: c.adminNotes || '',
            };

            return (
              <div key={c._id} className="ue-card p-6 space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <StatusBadge value={c.status} />
                      <span className="px-3 py-1 rounded-full bg-[#F3E8FF] text-[#6D28D9] text-xs font-semibold">
                        {c.category}
                      </span>
                      <span className="text-xs font-semibold text-[#52526B]">
                        Flat {c.flatNumber} (Block {c.block}) • Reported by{' '}
                        {c.raisedBy?.name || 'Resident'} on {formatDate(c.createdAt)}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-[#1E1E2E]">{c.title}</h2>
                    <p className="text-base text-[#3F3F52]">{c.description}</p>

                    {c.assignedStaff && (
                      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#F8F9FB] border border-[#E5E7EB] text-sm font-semibold text-[#1E1E2E]">
                        <UserCheck className="w-4 h-4 text-[#7C5DFA]" />
                        <span>Assigned Staff: {c.assignedStaff}</span>
                      </div>
                    )}

                    {c.adminNotes && (
                      <div className="text-sm text-[#52526B] bg-[#F8F9FB] border border-[#E5E7EB] rounded-xl p-3">
                        <strong className="text-[#1E1E2E]">Management Update:</strong>{' '}
                        {c.adminNotes}
                      </div>
                    )}
                  </div>

                  {c.imageUrl && (
                    <div className="lg:w-56 shrink-0">
                      <img
                        src={c.imageUrl}
                        alt={c.title}
                        className="w-full h-36 object-cover rounded-xl border border-[#E5E7EB]"
                      />
                    </div>
                  )}
                </div>

                {/* Real-time 3-step Status Stepper */}
                <div className="bg-[#F8F9FB] border border-[#E5E7EB] rounded-xl p-4">
                  <div className="grid grid-cols-3 gap-3">
                    {stepsOrder.map((step, idx) => {
                      const reached = idx <= activeStepIndex;
                      return (
                        <div key={step} className="space-y-1.5">
                          <div
                            className={`h-2 rounded-full ${
                              reached ? 'bg-[#7C5DFA]' : 'bg-[#E5E7EB]'
                            }`}
                          />
                          <div
                            className={`text-xs font-bold ${
                              reached ? 'text-[#6D28D9]' : 'text-[#6B7280]'
                            }`}
                          >
                            {idx + 1}. {step}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Existing Rating Display */}
                {c.rating && (
                  <div className="rounded-xl bg-[#EDE9FE] border border-[#DDD6FE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1 text-[#6D28D9]">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= c.rating ? 'fill-[#7C5DFA] text-[#7C5DFA]' : 'text-[#C4B5FD]'
                            }`}
                          />
                        ))}
                        <span className="ml-2 text-sm font-bold text-[#1E1E2E]">
                          Resident Rating: {c.rating}/5
                        </span>
                      </div>
                      {c.feedbackComment && (
                        <p className="text-sm text-[#27273A] mt-1">“{c.feedbackComment}”</p>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-[#6D28D9]">
                      Resolved {formatDate(c.resolvedAt)}
                    </span>
                  </div>
                )}

                {/* Resident Rating & Feedback Form (after Resolved) */}
                {canSubmitFeedback && (
                  <div className="rounded-xl border border-[#7C5DFA] bg-[#F3E8FF]/50 p-4 space-y-3">
                    <div className="text-sm font-bold text-[#1E1E2E]">
                      Complaint Resolved — Rate the Service (1–5 Stars)
                    </div>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() =>
                            setFeedbackDrafts((p) => ({
                              ...p,
                              [c._id]: { ...draftFeedback, rating: star },
                            }))
                          }
                          className="p-1.5 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#7C5DFA]"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= draftFeedback.rating
                                ? 'fill-[#7C5DFA] text-[#7C5DFA]'
                                : 'text-[#6B7280]'
                            }`}
                          />
                        </button>
                      ))}
                      <span className="text-sm font-semibold text-[#6D28D9] ml-2">
                        {draftFeedback.rating} / 5 Stars
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={draftFeedback.feedbackComment}
                        onChange={(e) =>
                          setFeedbackDrafts((p) => ({
                            ...p,
                            [c._id]: { ...draftFeedback, feedbackComment: e.target.value },
                          }))
                        }
                        placeholder="Share feedback on technician punctuality and work quality..."
                        className="ue-input flex-1"
                      />
                      <button
                        type="button"
                        onClick={() => handleFeedbackSubmit(c._id)}
                        className="ue-btn-primary shrink-0"
                      >
                        Submit Feedback
                      </button>
                    </div>
                  </div>
                )}

                {/* Admin Assignment & Status Controls */}
                {isAdmin && (
                  <div className="pt-4 border-t border-[#E5E7EB] grid md:grid-cols-12 gap-3 items-end">
                    <div className="md:col-span-3">
                      <label className="ue-label">Update Status</label>
                      <select
                        value={adminDraft.status}
                        onChange={(e) =>
                          setAdminEdits((p) => ({
                            ...p,
                            [c._id]: { ...adminDraft, status: e.target.value },
                          }))
                        }
                        className="ue-input text-sm"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>
                    <div className="md:col-span-4">
                      <label className="ue-label">Assign Maintenance Staff</label>
                      <select
                        value={adminDraft.assignedStaff}
                        onChange={(e) =>
                          setAdminEdits((p) => ({
                            ...p,
                            [c._id]: { ...adminDraft, assignedStaff: e.target.value },
                          }))
                        }
                        className="ue-input text-sm"
                      >
                        <option value="">-- Unassigned --</option>
                        {STAFF_PRESETS.map((staff) => (
                          <option key={staff} value={staff}>
                            {staff}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-3">
                      <label className="ue-label">Admin Notes</label>
                      <input
                        value={adminDraft.adminNotes}
                        onChange={(e) =>
                          setAdminEdits((p) => ({
                            ...p,
                            [c._id]: { ...adminDraft, adminNotes: e.target.value },
                          }))
                        }
                        placeholder="Technician dispatch note..."
                        className="ue-input text-sm"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <button
                        type="button"
                        onClick={() => handleAdminUpdate(c._id)}
                        className="ue-btn-dark w-full text-sm py-2.5"
                      >
                        Save Update
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ComplaintsPage;
