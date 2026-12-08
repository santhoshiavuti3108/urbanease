import { Link } from 'react-router-dom';
import UrbanEaseLogo from './UrbanEaseLogo';

const Footer = () => {
  return (
    <footer className="bg-[#1E1E2E] text-[#FAFAFC] border-t border-[#27273A] mt-16 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <UrbanEaseLogo dark />
            <p className="mt-3 text-sm text-[#DDD6FE] max-w-md">
              Smart Society Governance Platform for <span className="font-semibold text-white">Greenwood Residency, Hyderabad</span>. Transparent billing, resident voting, and digital maintenance management.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm font-medium text-[#DDD6FE]">
            <Link to="/dashboard" className="hover:text-white transition-colors">
              Dashboard
            </Link>
            <Link to="/complaints" className="hover:text-white transition-colors">
              Complaints
            </Link>
            <Link to="/voting" className="hover:text-white transition-colors">
              Voting
            </Link>
            <Link to="/finance" className="hover:text-white transition-colors">
              Finance
            </Link>
            <Link to="/notices" className="hover:text-white transition-colors">
              Notices
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#27273A] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#C4B5FD]">
          <span>© {new Date().getFullYear()} UrbanEase — Easy Urban Management. All rights reserved.</span>
          <span>Greenwood Residency Association • Madhapur, Hyderabad 500081</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
