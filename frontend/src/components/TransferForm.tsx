import { useState } from 'react';
import type { Account, AccountDetail } from '../types';
import { useTransferMutation } from '../api/apiSlice';
import { money } from '../lib/money';
import { extractApiError } from '../lib/apiError';

type TransferStatus = 'pending' | 'success' | 'failed';
type TransferRow = {
  key: number;
  to: number;
  toOwner?: string;
  amount: number;
  status: TransferStatus;
  message: string;
};

const badge: Record<TransferStatus, string> = {
  pending: 'border-warn/40 bg-warn/15 text-warn',
  success: 'border-pos/40 bg-pos/15 text-pos',
  failed: 'border-danger/40 bg-danger/15 text-danger',
};

export default function TransferForm({ account, others }: { account: AccountDetail; others: Account[] }) {
  const [to, setTo] = useState<string>(others[0]?.id != null ? String(others[0].id) : '');
  const [amount, setAmount] = useState('');
  const [rows, setRows] = useState<TransferRow[]>([]);
  const [transfer, { isLoading }] = useTransferMutation();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!to || !amt || amt <= 0) return;
    const key = Date.now();
    const target = others.find((a) => a.id === Number(to));
    setRows((list) => [
      { key, to: Number(to), toOwner: target?.owner, amount: amt, status: 'pending', message: 'Processing…' },
      ...list,
    ]);
    try {
      await transfer({ id: account.id, toAccountId: Number(to), amount }).unwrap();
      setRows((list) => list.map((r) => (r.key === key ? { ...r, status: 'success', message: 'Completed' } : r)));
      setAmount('');
    } catch (err) {
      const message = extractApiError(err);
      setRows((list) => list.map((r) => (r.key === key ? { ...r, status: 'failed', message } : r)));
    }
  };

  return (
    <section className="rounded-card border border-line bg-panel p-[18px]">
      <h2 className="mb-[14px] text-base tracking-tight">Send transfer</h2>
      <form onSubmit={submit} className="mb-[6px] flex flex-col gap-3">
        <label className="flex flex-col gap-[6px]">
          <span className="text-[11px] uppercase tracking-[1px] text-muted">To account</span>
          <select
            className="w-full rounded-[9px] border border-line bg-panel-2 px-3 py-[10px] text-sm text-text outline-none focus:border-accent-2"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          >
            {others.length === 0 && <option value="">No other accounts</option>}
            {others.map((a) => (
              <option key={a.id} value={a.id}>
                {a.owner} (#{a.id}) — {money(a.balance)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-[6px]">
          <span className="text-[11px] uppercase tracking-[1px] text-muted">Amount (€)</span>
          <div className="relative flex items-center">
            <span className="pointer-events-none absolute left-3 font-semibold text-muted">€</span>
            <input
              className="w-full rounded-[9px] border border-line bg-panel-2 py-[10px] pl-[26px] pr-3 text-sm text-text outline-none focus:border-accent-2"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
        </label>
        <button
          type="submit"
          disabled={isLoading || others.length === 0}
          className="h-[41px] cursor-pointer rounded-[9px] bg-accent px-4 font-bold text-[#1a0d02] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? 'Sending…' : 'Send transfer'}
        </button>
      </form>

      <div className="mt-4 border-t border-line pt-[14px]">
        <div className="flex items-baseline justify-between">
          <h3 className="m-0 text-sm">Transfer status</h3>
          <span className="text-[11px] uppercase tracking-[1px] text-muted">this session</span>
        </div>
        {rows.length === 0 ? (
          <p className="m-0 mt-[10px] text-sm text-muted">No transfers initiated yet.</p>
        ) : (
          <ul className="scroll-feed mt-[10px] list-none p-0">
            {rows.map((r) => (
              <li
                key={r.key}
                className="grid grid-cols-[auto_1fr] items-center gap-x-[10px] gap-y-[2px] border-b border-panel-2 px-1 py-[9px] text-[13px]"
              >
                <span
                  className={`row-span-2 self-center rounded-full border px-2 py-1 text-center text-[10px] font-bold uppercase tracking-[0.5px] ${badge[r.status]}`}
                >
                  {r.status}
                </span>
                <span className="font-mono tabular-nums">
                  {money(r.amount)} → {r.toOwner ? `${r.toOwner} ` : ''}#{r.to}
                </span>
                <span className="text-xs text-muted">{r.message}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
