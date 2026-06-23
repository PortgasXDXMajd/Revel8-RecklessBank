import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  useListAccountsQuery,
  useGetAccountQuery,
  useDepositMutation,
  useWithdrawMutation,
} from '../api/apiSlice';
import { useAppDispatch } from '../app/hooks';
import { flash, showError } from '../features/ui/uiSlice';
import { extractApiError } from '../lib/apiError';
import { money } from '../lib/money';
import TransferForm from '../components/TransferForm';

const btn = 'cursor-pointer rounded-[9px] px-4 py-[10px] font-bold';
const backBtn =
  'self-start rounded-[9px] border border-line bg-panel px-4 py-[10px] font-semibold text-muted hover:border-accent-2 hover:text-text';

export default function AccountDetailPage() {
  const { id } = useParams();
  const accountId = Number(id);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { data: account } = useGetAccountQuery(accountId);
  const { data: accounts = [] } = useListAccountsQuery();
  const [deposit] = useDepositMutation();
  const [withdraw] = useWithdrawMutation();
  const [adjAmount, setAdjAmount] = useState('');

  if (!account) {
    return (
      <main className="flex flex-col gap-4">
        <button onClick={() => navigate('/accounts')} className={backBtn}>
          ← All accounts
        </button>
        <p className="text-muted">Loading account…</p>
      </main>
    );
  }

  const others = accounts.filter((a) => a.id !== account.id);

  const doAdjust = async (kind: 'deposit' | 'withdraw') => {
    const amt = Number(adjAmount);
    if (!amt || amt <= 0) return;
    try {
      if (kind === 'deposit') await deposit({ id: account.id, amount: adjAmount }).unwrap();
      else await withdraw({ id: account.id, amount: adjAmount }).unwrap();
      dispatch(flash(`${kind} complete`));
      setAdjAmount('');
    } catch (err) {
      dispatch(showError(extractApiError(err)));
    }
  };

  return (
    <main className="flex flex-col gap-4">
      <button onClick={() => navigate('/accounts')} className={backBtn}>
        ← All accounts
      </button>

      <div className="flex items-center justify-between rounded-card border border-line bg-panel p-[18px]">
        <div>
          <h2 className="mb-1 text-base tracking-tight">{account.owner}</h2>
          <span className="text-xs tabular-nums text-muted">Account #{account.id}</span>
        </div>
        <div className="text-right">
          <span className="block text-[11px] uppercase tracking-[1px] text-muted">Balance</span>
          <span className="font-mono text-[28px] font-bold tracking-tight tabular-nums text-accent">{money(account.balance)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <TransferForm account={account} others={others} />
          <div className="rounded-card border border-line bg-panel p-[18px]">
            <h3 className="m-0 mb-[10px] text-sm">Quick deposit / withdraw</h3>
            <div className="flex items-center gap-[10px]">
              <div className="relative flex flex-1 items-center">
                <span className="pointer-events-none absolute left-3 font-semibold text-muted">€</span>
                <input
                  className="w-full rounded-[9px] border border-line bg-panel-2 py-[10px] pl-[26px] pr-3 text-sm text-text outline-none focus:border-accent-2"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={adjAmount}
                  onChange={(e) => setAdjAmount(e.target.value)}
                />
              </div>
              <button
                type="button"
                className={`${btn} bg-pos text-[#04130c] transition hover:brightness-110`}
                onClick={() => doAdjust('deposit')}
              >
                Deposit
              </button>
              <button
                type="button"
                className={`${btn} bg-warn text-[#1a1402] transition hover:brightness-110`}
                onClick={() => doAdjust('withdraw')}
              >
                Withdraw
              </button>
            </div>
          </div>
        </div>

        <section className="rounded-card border border-line bg-panel p-[18px]">
          <div className="flex items-baseline justify-between">
            <h2 className="m-0 text-base tracking-tight">Last transactions</h2>
            <span className="text-[11px] uppercase tracking-[1px] text-muted">last 50 outgoing · newest first</span>
          </div>
          {!account.recentTransfers || account.recentTransfers.length === 0 ? (
            <p className="m-0 mt-[10px] text-sm text-muted">No outgoing transfers yet.</p>
          ) : (
            <ul className="scroll-feed mt-[10px] list-none p-0">
              {account.recentTransfers.map((t) => (
                <li
                  key={t.id}
                  className="grid grid-cols-[auto_1fr_auto] items-center gap-[10px] border-b border-panel-2 px-1 py-[9px] text-[13px]"
                >
                  <span className="font-mono tabular-nums text-accent-2">→ #{t.toAccountId}</span>
                  <span className="font-mono font-medium tabular-nums text-danger">-{money(t.amount)}</span>
                  <span className="text-right text-xs text-muted">{new Date(t.at).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
