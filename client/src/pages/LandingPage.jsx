import { Link } from 'react-router-dom';
import {
  MessageSquareWarning,
  IndianRupee,
  Vote,
  Bell,
  ArrowRight,
  Building2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const HERO_IMAGE_URL =
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1600&q=80';

const services = [
  {
    id: 'complaints',
    title: 'Complaint Management',
    desc: 'Raise complaints and track their progress from submission to resolution.',
    icon: MessageSquareWarning,
    to: '/complaints',
    badgeColor: 'bg-sky-50 text-sky-700 border-sky-200',
    image:
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'finance',
    title: 'Maintenance & Finance',
    desc: 'View maintenance bills, track payments and manage financial information.',
    icon: IndianRupee,
    to: '/finance',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    image:
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'voting',
    title: 'Community Voting',
    desc: 'Participate in society polls and share your opinion on important decisions.',
    icon: Vote,
    to: '/voting',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    image:
      'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'notices',
    title: 'Notice Board',
    desc: 'Stay updated with important announcements, events and community information.',
    icon: Bell,
    to: '/notices',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    image:
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80',
  },
];

const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#1E293B]">
      {/* Full-Width Hero Section */}
      <section className="relative w-full min-h-[540px] lg:min-h-[600px] flex items-center overflow-hidden bg-[#0F172A]">
        <img
          src={HERO_IMAGE_URL}
          alt="UrbanEase residential community architecture"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-75"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(15,23,42,0.88) 0%, rgba(15,23,42,0.68) 52%, rgba(15,23,42,0.35) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 sm:px-10 lg:px-14 py-16">
          <div className="max-w-xl space-y-5 text-white">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 px-3.5 py-1 text-xs font-semibold tracking-wide text-slate-100">
              <Building2 className="w-3.5 h-3.5 text-sky-300" />
              <span>UrbanEase • Easy Urban Management</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight leading-[1.12] text-white">
              Welcome to a Smarter Way of Community Living
            </h1>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-lg">
              Manage your residential community with ease. Stay connected, pay maintenance bills,
              raise complaints, participate in community decisions and stay informed.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                to={isAuthenticated ? '/dashboard' : '/login'}
                className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-bold text-[#0F172A] shadow-md hover:bg-slate-100 transition"
              >
                <span>{isAuthenticated ? 'Go to Dashboard' : 'Get Started'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              {!isAuthenticated && (
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-md border border-white/40 bg-white/10 backdrop-blur-sm px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition"
                >
                  <span>Register Flat</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Our Community Services — 4 Cards Section */}
      <section id="services" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] tracking-tight">
            Our Community Services
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#64748B]">
            Everything your residential community needs in one place — Easy Urban Management
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {services.map((item) => {
            const IconComponent = item.icon;
            const targetPath = isAuthenticated ? item.to : '/login';

            return (
              <Link
                key={item.id}
                to={targetPath}
                className="group flex flex-col sm:flex-row items-stretch bg-white rounded-xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-slate-300 transition-all overflow-hidden"
              >
                <div className="flex-1 p-6 flex flex-col justify-center">
                  <div
                    className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border mb-3 ${item.badgeColor}`}
                  >
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <h3 className="text-xl font-bold text-[#1E293B] group-hover:text-[#0F172A] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{item.desc}</p>
                </div>

                <div className="sm:w-44 md:w-48 h-44 sm:h-auto shrink-0 overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm px-6 py-8 sm:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-bold text-[#1E293B]">Be Part of Your Community</h3>
            <p className="mt-1 text-sm text-[#64748B]">
              Access your UrbanEase community account to get started.
            </p>
          </div>
          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition shrink-0"
          >
            <span>{isAuthenticated ? 'Open Dashboard' : 'Sign In to UrbanEase'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;