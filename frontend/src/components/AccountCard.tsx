import { useNavigate } from 'react-router-dom';
import type { Account } from '../types';
import { money } from '../lib/money';

export default function AccountCard({ account }: { account: Account }) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(`/accounts/${account.id}`)}
      className="group flex w-full items-center justify-between rounded-card border border-line bg-panel px-4 py-[14px] text-left text-text transition-colors hover:border-accent-2"
    >
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="font-semibold">{account.owner}</span>
          <span className="text-xs tabular-nums text-muted">#{account.id}</span>
        </div>
        <div className="font-mono text-[20px] font-bold tracking-tight tabular-nums">{money(account.balance)}</div>
      </div>
      <span aria-hidden className="pl-3 text-[30px] leading-none text-muted group-hover:text-accent-2">
        ›
      </span>
    </button>
  );
}
