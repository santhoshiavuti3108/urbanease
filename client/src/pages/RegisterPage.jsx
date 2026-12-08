import { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../api/axios';
import UrbanEaseLogo from '../components/UrbanEaseLogo';

const RegisterPage = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    flatNumber: '',
    block: 'A',
    residentType: 'Owner',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/register', form);
      setSuccessMsg(data.message);
      setForm({
        name: '',
        email: '',
        password: '',
        phone: '',
        flatNumber: '',
        block: 'A',
        residentType: 'Owner',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] bg-[#FAFAFC] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <UrbanEaseLogo />
          </div>
          <h1 className="text-3xl font-extrabold text-[#1E1E2E]">Resident Flat Registration</h1>
          <p className="text-base text-[#52526B] mt-2">
            Register your household at Greenwood Residency, Hyderabad. Accounts remain{' '}
            <strong className="text-[#1E1E2E]">Pending</strong> until verified by the Society Admin.
          </p>
        </div>

        <div className="ue-card p-6 sm:p-8">
          {successMsg ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#EDE9FE] text-[#7C5DFA] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-[#1E1E2E]">Registration Submitted!</h2>
              <p className="text-base text-[#52526B] max-w-md mx-auto">{successMsg}</p>
              <div className="pt-3 flex justify-center gap-3">
                <Link to="/login" className="ue-btn-primary">
                  Go to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#1E1E2E] bg-[#F8F9FB] p-4 flex items-start gap-3 text-sm text-[#1E1E2E]"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="ue-label">
                    Full Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g., Srinivas Rao"
                    className="ue-input"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="ue-label">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    required
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98490 00000"
                    className="ue-input"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="email" className="ue-label">
                    Email Address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="srinivas@example.com"
                    className="ue-input"
                  />
                </div>
                <div>
                  <label htmlFor="password" className="ue-label">
                    Password (min 6 chars)
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Create a secure password"
                    className="ue-input"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="block" className="ue-label">
                    Block
                  </label>
                  <select
                    id="block"
                    name="block"
                    value={form.block}
                    onChange={handleChange}
                    className="ue-input"
                  >
                    <option value="A">Block A</option>
                    <option value="B">Block B</option>
                    <option value="C">Block C</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="flatNumber" className="ue-label">
                    Flat Number
                  </label>
                  <input
                    id="flatNumber"
                    name="flatNumber"
                    required
                    value={form.flatNumber}
                    onChange={handleChange}
                    placeholder="e.g., A-304"
                    className="ue-input uppercase"
                  />
                </div>
                <div>
                  <label htmlFor="residentType" className="ue-label">
                    Occupancy Type
                  </label>
                  <select
                    id="residentType"
                    name="residentType"
                    value={form.residentType}
                    onChange={handleChange}
                    className="ue-input"
                  >
                    <option value="Owner">Owner</option>
                    <option value="Tenant">Tenant</option>
                  </select>
                </div>
              </div>

              <button type="submit" disabled={submitting} className="ue-btn-primary w-full py-3">
                <UserPlus className="w-5 h-5" />
                <span>{submitting ? 'Submitting Registration...' : 'Submit Registration'}</span>
              </button>

              <p className="text-center text-sm text-[#52526B]">
                Already approved?{' '}
                <Link to="/login" className="font-bold text-[#7C5DFA] hover:text-[#6D28D9]">
                  Sign In here
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
