import { ArrowUp, Check } from 'lucide-react';

export default function ResumeIllustration({ upload = false }: { upload?: boolean }) {
  const Icon = upload ? ArrowUp : Check;
  return (
    <svg viewBox="0 0 140 108" width="140" height="108" fill="none" aria-hidden="true">
      <ellipse cx="69" cy="96" rx="52" ry="5" fill="#e8e6fe" />
      <rect x="39" y="12" width="66" height="80" rx="8" transform="rotate(11 72 52)" fill="#d8d4ff" stroke="#b7affc" />
      <g transform="rotate(-7 62 53)">
        <rect x="29" y="10" width="67" height="84" rx="8" fill="white" stroke="#a9a1f7" strokeWidth="1.5" />
        <circle cx="47" cy="29" r="8" fill="#8a7ef4" />
        <path stroke="#8a7ef4" strokeWidth="4" strokeLinecap="round" d="M63 26h21" />
        <path stroke="#d6d2fc" strokeWidth="4" strokeLinecap="round" d="M63 33h14M42 48h41M42 57h36M42 66h41M42 75h22" />
      </g>
      <circle cx="99" cy="78" r="20" fill="#5849df" stroke="white" strokeWidth="3" />
      <Icon x="88" y="67" width="22" height="22" color="white" style={{ strokeWidth: 2.6 }} />
    </svg>
  );
}
