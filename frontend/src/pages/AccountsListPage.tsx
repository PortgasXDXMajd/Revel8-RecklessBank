import { useListAccountsQuery } from '../api/apiSlice';
import { money } from '../lib/money';
import CreateAccountForm from '../components/CreateAccountForm';
import SeedPanel from '../components/SeedPanel';
import AccountCard from '../components/AccountCard';

const summaryCard = 'flex-1 rounded-card border border-line bg-panel px-[18px] py-4';

export default function AccountsListPage() {
  const { data: accounts = [] } = useListAccountsQuery();
  const total = accounts.reduce((sum, a) => sum + Number(a.balance), 0);

  return (
    <main className="flex flex-col gap-4">
      <div className="flex gap-[14px]">
        <div className={summaryCard}>
          <span className="mb-[6px] block text-xs uppercase tracking-[1px] text-muted">Accounts</span>
          <span className="font-mono text-2xl font-bold tracking-tight tabular-nums">{accounts.length}</span>
        </div>
        <div className={summaryCard}>
          <span className="mb-[6px] block text-xs uppercase tracking-[1px] text-muted">Total on book</span>
          <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-accent">{money(total)}</span>
        </div>
      </div>

      <CreateAccountForm />
      <SeedPanel />

      <div className="rounded-card border border-line bg-panel p-[18px]">
        <h2 className="mb-[14px] text-base tracking-tight">Accounts</h2>
        <div className="flex flex-col gap-[10px]">
          {accounts.length === 0 && (
            <p className="m-0 text-sm text-muted">No accounts yet — open one above to begin.</p>
          )}
          {accounts.map((a) => (
            <AccountCard key={a.id} account={a} />
          ))}
        </div>
      </div>
    </main>
  );
}
