import { useState } from 'react';
import { useLoadTesting } from '../features/loadTesting/useLoadTesting';

const SEED_ACCOUNTS = 50;
const DEFAULT_TRANSFERS = 200;
const btn = 'h-[41px] cursor-pointer rounded-[9px] px-4 font-bold disabled:cursor-not-allowed disabled:opacity-50';
const btnGreen = `${btn} bg-accent text-[#1a0d02] transition hover:brightness-110`;
const btnBlue = `${btn} bg-accent-2 text-[#04131c] transition hover:brightness-110`;

const rate = (count: number, ms: number): string =>
  ms > 0 ? `${Math.round((count / ms) * 1000).toLocaleString()} ops/s` : '—';

export default function SeedPanel() {
  const { busyTask, results, seedAccounts, randomTransfers } = useLoadTesting();
  const [transferCount, setTransferCount] = useState(String(DEFAULT_TRANSFERS));
  const [pending, setPending] = useState<'seed' | 'transfer' | null>(null);

  const transfers = Math.floor(Number(transferCount));
  const transfersValid = Number.isFinite(transfers) && transfers > 0;
  const disabled = busyTask !== null || pending !== null;

  const confirm = () => {
    if (pending === 'seed') seedAccounts(SEED_ACCOUNTS);
    else if (pending === 'transfer' && transfersValid) randomTransfers(transfers);
    setPending(null);
  };
  const confirmMessage =
    pending === 'seed'
      ? `Seed ${SEED_ACCOUNTS} random accounts into the bank?`
      : `Fire ${transfers} random transfers across all accounts?`;

  return (
    <div className="rounded-card border border-line bg-panel p-[18px]">
      <div className="mb-[14px] flex items-baseline justify-between">
        <h2 className="m-0 text-base tracking-tight">Load testing</h2>
        <span className="text-[11px] uppercase tracking-[1px] text-muted">seed &amp; benchmark</span>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <button type="button" className={btnGreen} disabled={disabled} onClick={() => setPending('seed')}>
          {busyTask === 'seed' ? 'Seeding…' : `Seed ${SEED_ACCOUNTS} random accounts`}
        </button>
        <div className="flex min-w-[220px] flex-1 items-end gap-[10px]">
          <label className="flex min-w-[110px] flex-1 flex-col gap-[6px]">
            <span className="text-[11px] uppercase tracking-[1px] text-muted"># transfers</span>
            <input
              className="w-full rounded-[9px] border border-line bg-panel-2 px-3 py-[10px] text-sm text-text outline-none focus:border-accent-2"
              type="number"
              min="1"
              step="1"
              value={transferCount}
              onChange={(e) => setTransferCount(e.target.value)}
            />
          </label>
          <button
            type="button"
            className={btnBlue}
            disabled={disabled || !transfersValid}
            onClick={() => setPending('transfer')}
          >
            {busyTask === 'transfer' ? 'Transferring…' : 'Fire random transfers'}
          </button>
        </div>
      </div>

      {pending && (
        <div className="mt-[14px] flex flex-wrap items-center justify-between gap-[14px] rounded-[10px] border border-warn/40 bg-warn/10 px-[14px] py-3">
          <span className="text-sm text-warn">{confirmMessage}</span>
          <div className="flex gap-[10px]">
            <button type="button" className={btnGreen} onClick={confirm}>
              Confirm
            </button>
            <button
              type="button"
              className="h-[41px] cursor-pointer rounded-[9px] border border-line bg-panel px-4 font-semibold text-muted hover:border-accent-2 hover:text-text"
              onClick={() => setPending(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="scroll-feed mt-[14px]">
        {results.length === 0 ? (
          <p className="m-0 text-sm text-muted">
            Run a job to see timing. Transfers run concurrently against the backend.
          </p>
        ) : (
          <ul className="m-0 list-none p-0">
            {results.map((r, i) => (
              <li
                key={`${r.at.getTime()}-${i}`}
                className="grid grid-cols-[1fr_auto_auto_auto] items-baseline gap-[14px] border-b border-panel-2 px-1 py-[9px] text-[13px]"
              >
                <span className="font-semibold text-text">{r.label}</span>
                <span className="font-mono font-bold tabular-nums text-accent-2">{r.ms.toFixed(0)} ms</span>
                <span className="font-mono tabular-nums text-muted">{rate(r.count, r.ms)}</span>
                <span className="font-mono text-xs tabular-nums">
                  <span className="text-pos">{r.ok} ok</span>
                  {r.failed > 0 && <span className="text-danger"> · {r.failed} failed</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
