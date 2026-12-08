import { useState } from 'react';
import { UserCircle, KeyRound, CheckCircle2, Save } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

const ProfilePage = () => {
  const { user, updateUserLocal } = useAuth();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    residentType: user?.residentType || 'Owner',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPwd, setSavingPwd] = useState(false);

  const [bannerMsg, setBannerMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setBannerMsg('');
    setSavingProfile(true);
    try {
      const { data } = await api.put('/auth/profile', profileForm);
      updateUserLocal(data.user);
      setBannerMsg('Profile details updated successfully.');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setBannerMsg('');

    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }

    setSavingPwd(true);
    try {
      const { data } = await api.put('/auth/change-password', {
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
      setBannerMsg(data.message);
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#7C5DFA]">
          UrbanEase — Easy Urban Management
        </p>
        <h1 className="text-3xl font-extrabold text-[#1E1E2E]">My Resident Profile</h1>
        <p className="text-sm text-[#52526B] mt-1">
          Manage your contact information and account security for Greenwood Residency.
        </p>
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

      {/* Account Summary */}
      <div className="ue-card p-6 bg-[#F8F9FB] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#7C5DFA] text-white flex items-center justify-center">
            <UserCircle className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#1E1E2E]">{user?.name}</h2>
            <p className="text-sm text-[#52526B]">
              {user?.email} • Flat <strong className="text-[#1E1E2E]">{user?.flatNumber}</strong>{' '}
              (Block {user?.block})
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge value={user?.role} />
          <StatusBadge value={user?.status} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Update Profile Form */}
        <form onSubmit={handleProfileSave} className="ue-card p-6 space-y-4">
          <h3 className="text-lg font-bold text-[#1E1E2E]">Personal & Flat Details</h3>

          <div>
            <label className="ue-label">Full Name</label>
            <input
              required
              value={profileForm.name}
              onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
              className="ue-input"
            />
          </div>

          <div>
            <label className="ue-label">Phone Number</label>
            <input
              required
              value={profileForm.phone}
              onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
              className="ue-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="ue-label">Flat Number</label>
              <input value={user?.flatNumber || ''} disabled className="ue-input bg-[#F8F9FB]" />
            </div>
            <div>
              <label className="ue-label">Occupancy Type</label>
              <select
                value={profileForm.residentType}
                onChange={(e) => setProfileForm((p) => ({ ...p, residentType: e.target.value }))}
                className="ue-input"
              >
                <option value="Owner">Owner</option>
                <option value="Tenant">Tenant</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={savingProfile} className="ue-btn-primary w-full">
            <Save className="w-4 h-4" />
            <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </form>

        {/* Change Password Form */}
        <form onSubmit={handlePasswordChange} className="ue-card p-6 space-y-4">
          <h3 className="text-lg font-bold text-[#1E1E2E]">Update Account Password</h3>

          <div>
            <label className="ue-label">Current Password</label>
            <input
              type="password"
              required
              value={pwdForm.currentPassword}
              onChange={(e) => setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))}
              className="ue-input"
            />
          </div>

          <div>
            <label className="ue-label">New Password (min 6 chars)</label>
            <input
              type="password"
              required
              minLength={6}
              value={pwdForm.newPassword}
              onChange={(e) => setPwdForm((p) => ({ ...p, newPassword: e.target.value }))}
              className="ue-input"
            />
          </div>

          <div>
            <label className="ue-label">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={pwdForm.confirmPassword}
              onChange={(e) => setPwdForm((p) => ({ ...p, confirmPassword: e.target.value }))}
              className="ue-input"
            />
          </div>

          <button type="submit" disabled={savingPwd} className="ue-btn-dark w-full">
            <KeyRound className="w-4 h-4" />
            <span>{savingPwd ? 'Updating...' : 'Change Password'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
