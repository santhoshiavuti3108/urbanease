import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, ShieldCheck, User, AlertCircle } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import UrbanEaseLogo from '../components/UrbanEaseLogo';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const fillDemoAdmin = () => {
    setEmail('admin@urbanease.in');
    setPassword('Admin@123');
    setError('');
  };

  const fillDemoResident = () => {
    setEmail('ananya.a102@urbanease.in');
    setPassword('Resident@123');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.token, data.user);
      navigate(data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] bg-[#FAFAFC] py-12 px-4 sm:px-6 lg:px-8 flex items-center">
      <div className="max-w-5xl w-full mx-auto grid lg:grid-cols-12 gap-8 items-center">
        {/* Left Hero / Branding & Demo Credentials */}
        <div className="lg:col-span-6 space-y-6">
          <UrbanEaseLogo size="lg" />
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E1E2E] leading-tight">
            Sign in to <span className="text-[#7C5DFA]">Greenwood Residency</span>
          </h1>
          <p className="text-base text-[#52526B]">
            Access your flat maintenance bills, raise repair tickets, vote in society polls, and
            view live financial transparency reports.
          </p>

          <div className="ue-card p-5 bg-[#F8F9FB] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#1E1E2E]">
                Demo Credentials (One-Click Fill)
              </h2>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9]">
                Ready to Test
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <div className="bg-white border border-[#E5E7EB] rounded-xl p-3.5 space-y-1">
                <div className="font-bold text-[#1E1E2E] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#7C5DFA]" />
                  Society Admin
                </div>
                <div className="text-xs text-[#52526B] break-all">admin@urbanease.in</div>
                <div className="text-xs font-mono text-[#1E1E2E]">Pass: Admin@123</div>
              </div>

              <div className="bg-white border border-[#E5E7EB] rounded-xl p-3.5 space-y-1">
                <div className="font-bold text-[#1E1E2E] flex items-center gap-1.5">
                  <User className="w-4 h-4 text-[#7C5DFA]" />
                  Resident (Flat A-102)
                </div>
                <div className="text-xs text-[#52526B] break-all">ananya.a102@urbanease.in</div>
                <div className="text-xs font-mono text-[#1E1E2E]">Pass: Resident@123</div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="ue-btn-secondary w-full text-sm py-2.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Fill Demo Admin</span>
              </button>
              <button
                type="button"
                onClick={fillDemoResident}
                className="ue-btn-outline w-full text-sm py-2.5"
              >
                <User className="w-4 h-4 text-[#7C5DFA]" />
                <span>Fill Demo Resident</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="lg:col-span-6">
          <div className="ue-card p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-[#1E1E2E]">Welcome Back</h2>
            <p className="text-sm text-[#52526B] mt-1">
              Enter your registered email and password to continue.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-[#1E1E2E] bg-[#F8F9FB] p-4 flex items-start gap-3 text-sm text-[#1E1E2E]"
              >
                <AlertCircle className="w-5 h-5 text-[#1E1E2E] shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label htmlFor="email" className="ue-label">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="resident@urbanease.in"
                  className="ue-input"
                />
              </div>

              <div>
                <label htmlFor="password" className="ue-label">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="ue-input"
                />
              </div>

              <button type="submit" disabled={submitting} className="ue-btn-primary w-full py-3">
                <LogIn className="w-5 h-5" />
                <span>{submitting ? 'Signing In...' : 'Sign In to UrbanEase'}</span>
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#E5E7EB] text-center text-sm text-[#52526B]">
              New resident at Greenwood Residency?{' '}
              <Link to="/register" className="font-bold text-[#7C5DFA] hover:text-[#6D28D9]">
                Register your Flat
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
