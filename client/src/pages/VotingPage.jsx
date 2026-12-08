import { useEffect, useState } from 'react';
import { Vote, Plus, CheckCircle2, Lock, Trash2, Calendar } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

const VotingPage = () => {
  const { user, isAdmin } = useAuth();
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [showCreate, setShowCreate] = useState(false);

  const defaultClose = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const [newPoll, setNewPoll] = useState({
    title: '',
    description: '',
    closingDate: defaultClose,
    options: ['', ''],
  });
  const [bannerMsg, setBannerMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchPolls = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/polls');
      setPolls(data.polls);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to load society polls.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolls();
  }, []);

  const handleCastVote = async (pollId) => {
    setErrorMsg('');
    setBannerMsg('');
    const optionIndex = selectedOptions[pollId];
    if (optionIndex === undefined || optionIndex === null) {
      setErrorMsg('Please select an option before submitting your flat vote.');
      return;
    }

    try {
      const { data } = await api.post(`/polls/${pollId}/vote`, { optionIndex });
      setPolls((prev) => prev.map((p) => (p._id === pollId ? data.poll : p)));
      setBannerMsg(data.message);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to submit vote.');
    }
  };

  const handleCreatePoll = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setBannerMsg('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/polls', {
        title: newPoll.title,
        description: newPoll.description,
        closingDate: new Date(newPoll.closingDate + 'T23:59:59').toISOString(),
        options: newPoll.options.filter((o) => o.trim()),
      });
      setPolls((prev) => [data.poll, ...prev]);
      setBannerMsg('New society poll published for all approved flats.');
      setShowCreate(false);
      setNewPoll({ title: '', description: '', closingDate: defaultClose, options: ['', ''] });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to create poll.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClosePoll = async (pollId) => {
    setErrorMsg('');
    try {
      const { data } = await api.patch(`/polls/${pollId}/close`);
      setPolls((prev) => prev.map((p) => (p._id === pollId ? data.poll : p)));
      setBannerMsg('Poll moved to Closed Polls History Log.');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to close poll.');
    }
  };

  const activePolls = polls.filter((p) => !p.isClosed);
  const closedPolls = polls.filter((p) => p.isClosed);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#7C5DFA]">
            UrbanEase — Easy Urban Management
          </p>
          <h1 className="text-3xl font-extrabold text-[#1E1E2E]">Online Voting & Society Polls</h1>
          <p className="text-sm text-[#52526B] mt-1">
            Strict <strong className="text-[#1E1E2E]">one vote per flat/household</strong>{' '}
            enforcement (Your Flat: <strong className="text-[#7C5DFA]">{user?.flatNumber}</strong>).
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowCreate((p) => !p)}
            className="ue-btn-primary shrink-0"
          >
            <Plus className="w-5 h-5" />
            <span>{showCreate ? 'Close Poll Builder' : 'Create New Poll'}</span>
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

      {/* Admin-only Poll Creation */}
      {isAdmin && showCreate && (
        <div className="ue-card p-6 sm:p-8 bg-white">
          <h2 className="text-xl font-bold text-[#1E1E2E] mb-4">Create Society Poll (Admin)</h2>
          <form onSubmit={handleCreatePoll} className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="ue-label">Poll Title</label>
                <input
                  required
                  value={newPoll.title}
                  onChange={(e) => setNewPoll((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g., Approve Solar Water Heater Installation on Block A Terrace?"
                  className="ue-input"
                />
              </div>
              <div>
                <label className="ue-label">Closing Date</label>
                <input
                  type="date"
                  required
                  value={newPoll.closingDate}
                  onChange={(e) => setNewPoll((p) => ({ ...p, closingDate: e.target.value }))}
                  className="ue-input"
                />
              </div>
            </div>

            <div>
              <label className="ue-label">Description & Context</label>
              <textarea
                required
                rows={2}
                value={newPoll.description}
                onChange={(e) => setNewPoll((p) => ({ ...p, description: e.target.value }))}
                placeholder="Provide clear budget or operational details for residents..."
                className="ue-input"
              />
            </div>

            <div className="space-y-2.5">
              <label className="ue-label">Voting Options (minimum 2)</label>
              {newPoll.options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    required
                    value={opt}
                    onChange={(e) => {
                      const updated = [...newPoll.options];
                      updated[idx] = e.target.value;
                      setNewPoll((p) => ({ ...p, options: updated }));
                    }}
                    placeholder={`Option ${idx + 1}`}
                    className="ue-input"
                  />
                  {newPoll.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() =>
                        setNewPoll((p) => ({
                          ...p,
                          options: p.options.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-2.5 rounded-xl border border-[#E5E7EB] text-[#1E1E2E] hover:bg-[#F8F9FB]"
                      aria-label="Remove option"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => setNewPoll((p) => ({ ...p, options: [...p.options, ''] }))}
                className="ue-btn-secondary text-sm py-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Option</span>
              </button>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowCreate(false)} className="ue-btn-outline">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="ue-btn-primary">
                {submitting ? 'Publishing...' : 'Publish Poll'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Active Polls */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[#1E1E2E]">Active Open Polls ({activePolls.length})</h2>
        </div>

        {loading ? (
          <div className="ue-card p-8 text-center text-[#52526B]">Loading polls...</div>
        ) : activePolls.length === 0 ? (
          <div className="ue-card p-8 text-center text-[#52526B]">
            No active polls at the moment.
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-6">
            {activePolls.map((poll) => (
              <div key={poll._id} className="ue-card p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-xs font-bold">
                      Open Poll • {poll.totalVotes} Flat Vote(s)
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#52526B]">
                      <Calendar className="w-3.5 h-3.5 text-[#7C5DFA]" />
                      Closes {formatDate(poll.closingDate)}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-[#1E1E2E]">{poll.title}</h3>
                  <p className="text-sm text-[#52526B]">{poll.description}</p>

                  {poll.hasUserFlatVoted && (
                    <div className="rounded-xl bg-[#F3E8FF] border border-[#DDD6FE] px-4 py-2.5 text-sm font-semibold text-[#6D28D9] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        Flat {user?.flatNumber} has already voted (1 vote per flat enforced).
                      </span>
                    </div>
                  )}

                  {/* Options + Live Lavender Progress Bars */}
                  <div className="space-y-3 pt-2">
                    {poll.options.map((opt) => {
                      const isChosen = poll.userFlatOptionIndex === opt.index;
                      const isSelected = selectedOptions[poll._id] === opt.index;
                      return (
                        <div
                          key={opt._id || opt.index}
                          onClick={() => {
                            if (!poll.hasUserFlatVoted) {
                              setSelectedOptions((p) => ({ ...p, [poll._id]: opt.index }));
                            }
                          }}
                          className={`rounded-xl border p-3.5 transition-colors ${
                            poll.hasUserFlatVoted
                              ? isChosen
                                ? 'border-[#7C5DFA] bg-[#F3E8FF]/60'
                                : 'border-[#E5E7EB] bg-[#F8F9FB]'
                              : isSelected
                              ? 'border-[#7C5DFA] bg-[#EDE9FE]/50 cursor-pointer'
                              : 'border-[#E5E7EB] bg-white hover:border-[#7C5DFA] cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3 mb-2">
                            <div className="flex items-center gap-2.5">
                              {!poll.hasUserFlatVoted && (
                                <input
                                  type="radio"
                                  name={`poll-${poll._id}`}
                                  checked={isSelected}
                                  onChange={() =>
                                    setSelectedOptions((p) => ({ ...p, [poll._id]: opt.index }))
                                  }
                                  className="accent-[#7C5DFA] w-4 h-4"
                                />
                              )}
                              <span className="font-semibold text-sm text-[#1E1E2E]">
                                {opt.text}
                                {isChosen && (
                                  <span className="ml-2 text-xs font-bold text-[#7C5DFA]">
                                    (Your Flat's Vote)
                                  </span>
                                )}
                              </span>
                            </div>
                            <span className="text-sm font-bold text-[#1E1E2E] shrink-0">
                              {opt.percentage}% ({opt.votesCount})
                            </span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-[#EDE9FE] overflow-hidden">
                            <div
                              className="h-full bg-[#7C5DFA] rounded-full transition-all duration-300"
                              style={{ width: `${opt.percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB]">
                  {!poll.hasUserFlatVoted ? (
                    <button
                      type="button"
                      onClick={() => handleCastVote(poll._id)}
                      className="ue-btn-primary text-sm"
                    >
                      <Vote className="w-4 h-4" />
                      <span>Submit Vote for Flat {user?.flatNumber}</span>
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-[#52526B]">
                      Live results update automatically as flats vote.
                    </span>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleClosePoll(poll._id)}
                      className="ue-btn-outline text-xs py-2 px-3"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Close Poll</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Closed Polls History Log */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-[#1E1E2E]">
          Closed Polls History Log ({closedPolls.length})
        </h2>
        {closedPolls.length === 0 ? (
          <div className="ue-card p-6 text-sm text-[#52526B]">No closed polls yet.</div>
        ) : (
          <div className="space-y-4">
            {closedPolls.map((poll) => (
              <div key={poll._id} className="ue-card p-6 bg-[#F8F9FB] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <StatusBadge value="Closed" />
                      <span className="text-xs font-semibold text-[#52526B]">
                        Closed {formatDate(poll.closingDate)} • Total Participation:{' '}
                        {poll.totalVotes} Flats
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#1E1E2E]">{poll.title}</h3>
                    <p className="text-sm text-[#52526B] mt-1">{poll.description}</p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  {poll.options.map((opt) => (
                    <div
                      key={opt._id || opt.index}
                      className="bg-white border border-[#E5E7EB] rounded-xl p-3.5"
                    >
                      <div className="flex justify-between text-sm font-semibold text-[#1E1E2E] mb-1.5">
                        <span>{opt.text}</span>
                        <span>
                          {opt.percentage}% ({opt.votesCount})
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#EDE9FE] overflow-hidden">
                        <div
                          className="h-full bg-[#8B5CF6] rounded-full"
                          style={{ width: `${opt.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default VotingPage;
