import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquareWarning,
  Vote,
  IndianRupee,
  Bell,
  ShieldCheck,
  UserCircle,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import UrbanEaseLogo from './UrbanEaseLogo';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/complaints', label: 'Complaints', icon: MessageSquareWarning },
    { to: '/voting', label: 'Voting', icon: Vote },
    { to: '/finance', label: 'Finance', icon: IndianRupee },
    { to: '/notices', label: 'Notices', icon: Bell },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin Panel', icon: ShieldCheck }] : []),
    { to: '/profile', label: 'Profile', icon: UserCircle },
  ];

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-[#EDE9FE] text-[#6D28D9]'
        : 'text-[#27273A] hover:bg-[#F8F9FB] hover:text-[#7C5DFA]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E5E7EB] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-4">
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="shrink-0">
            <UrbanEaseLogo />
          </Link>

          {isAuthenticated ? (
            <>
              <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
                {navItems.map(({ to, label, icon: Icon }) => (
                  <NavLink key={to} to={to} className={linkClass}>
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </nav>

              <div className="hidden lg:flex items-center gap-3 shrink-0">
                <div className="text-right pr-2 border-r border-[#E5E7EB]">
                  <div className="text-sm font-bold text-[#1E1E2E]">{user?.name}</div>
                  <div className="text-xs font-medium text-[#52526B]">
                    Flat {user?.flatNumber} • {isAdmin ? 'Admin' : 'Resident'}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-[#F8F9FB] hover:bg-[#1E1E2E] hover:text-white text-[#1E1E2E] px-3.5 py-2 text-sm font-semibold transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="lg:hidden p-2.5 rounded-xl border border-[#E5E7EB] text-[#1E1E2E] hover:bg-[#F8F9FB]"
                aria-label="Toggle Menu"
              >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#1E1E2E] hover:bg-[#F8F9FB] border border-[#E5E7EB]"
              >
                Sign In
              </Link>
              <Link to="/register" className="ue-btn-primary text-sm px-4 py-2">
                Register Flat
              </Link>
            </div>
          )}
        </div>

        {isAuthenticated && mobileOpen && (
          <div className="lg:hidden pb-4 pt-2 border-t border-[#E5E7EB] space-y-2">
            <div className="px-3 py-2 rounded-xl bg-[#F8F9FB] border border-[#E5E7EB] flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-[#1E1E2E]">{user?.name}</div>
                <div className="text-xs text-[#52526B]">
                  Flat {user?.flatNumber} (Block {user?.block}) • {isAdmin ? 'Admin' : 'Resident'}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={linkClass}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
            <button
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E1E2E] text-white py-2.5 text-sm font-semibold"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
