/**
 * Strictly styled using only Lavender (#7C5DFA/#EDE9FE/#F3E8FF),
 * Charcoal (#1E1E2E/#27273A), and Pale White (#FAFAFC/#FFFFFF/#E5E7EB).
 */
const VARIANT_MAP = {
  // Lavender solid / soft tints
  Paid: 'bg-[#EDE9FE] text-[#6D28D9] border-[#DDD6FE]',
  Resolved: 'bg-[#EDE9FE] text-[#6D28D9] border-[#DDD6FE]',
  approved: 'bg-[#EDE9FE] text-[#6D28D9] border-[#DDD6FE]',
  Approved: 'bg-[#EDE9FE] text-[#6D28D9] border-[#DDD6FE]',
  'In Progress': 'bg-[#F3E8FF] text-[#7C5DFA] border-[#DDD6FE]',
  Events: 'bg-[#EDE9FE] text-[#6D28D9] border-[#DDD6FE]',
  Meeting: 'bg-[#F3E8FF] text-[#7C5DFA] border-[#DDD6FE]',
  admin: 'bg-[#7C5DFA] text-white border-[#7C5DFA]',
  Admin: 'bg-[#7C5DFA] text-white border-[#7C5DFA]',

  // Charcoal high-contrast for urgent / overdue / rejected / emergency
  Overdue: 'bg-[#1E1E2E] text-white border-[#1E1E2E]',
  Emergency: 'bg-[#1E1E2E] text-white border-[#1E1E2E]',
  rejected: 'bg-[#27273A] text-white border-[#27273A]',
  Rejected: 'bg-[#27273A] text-white border-[#27273A]',
  Closed: 'bg-[#27273A] text-[#FAFAFC] border-[#27273A]',

  // Pale white + charcoal border for open / unpaid / pending / general
  Open: 'bg-[#F8F9FB] text-[#1E1E2E] border-[#27273A]',
  Unpaid: 'bg-[#F8F9FB] text-[#1E1E2E] border-[#27273A]',
  pending: 'bg-[#FAFAFC] text-[#27273A] border-[#E5E7EB]',
  Pending: 'bg-[#FAFAFC] text-[#27273A] border-[#E5E7EB]',
  General: 'bg-[#F8F9FB] text-[#27273A] border-[#E5E7EB]',
  resident: 'bg-[#F8F9FB] text-[#27273A] border-[#E5E7EB]',
  Resident: 'bg-[#F8F9FB] text-[#27273A] border-[#E5E7EB]',
};

const StatusBadge = ({ value, className = '' }) => {
  const style = VARIANT_MAP[value] || 'bg-[#F8F9FB] text-[#1E1E2E] border-[#E5E7EB]';
  const label =
    value === 'approved'
      ? 'Approved'
      : value === 'pending'
      ? 'Pending'
      : value === 'rejected'
      ? 'Rejected'
      : value;

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${style} ${className}`}
    >
      {label}
    </span>
  );
};

export default StatusBadge;
