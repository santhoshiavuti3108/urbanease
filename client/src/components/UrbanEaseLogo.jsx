import { Building2 } from 'lucide-react';

const UrbanEaseLogo = ({ dark = false, size = 'md' }) => {
  const iconBox =
    size === 'lg' ? 'w-12 h-12 rounded-2xl' : size === 'sm' ? 'w-9 h-9 rounded-xl' : 'w-10 h-10 rounded-xl';
  const titleSize =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-lg' : 'text-xl';
  const taglineSize = size === 'lg' ? 'text-xs' : 'text-[11px]';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconBox} bg-[#7C5DFA] flex items-center justify-center text-white shadow-sm shrink-0`}
      >
        <Building2 className={size === 'lg' ? 'w-6 h-6' : 'w-5 h-5'} />
      </div>
      <div className="leading-tight text-left">
        <div
          className={`${titleSize} font-extrabold tracking-tight ${
            dark ? 'text-white' : 'text-[#1E1E2E]'
          }`}
        >
          Urban<span className={dark ? 'text-[#C4B5FD]' : 'text-[#7C5DFA]'}>Ease</span>
        </div>
        <div
          className={`${taglineSize} font-semibold tracking-wide uppercase ${
            dark ? 'text-[#DDD6FE]' : 'text-[#52526B]'
          }`}
        >
          Easy Urban Management
        </div>
      </div>
    </div>
  );
};

export default UrbanEaseLogo;
