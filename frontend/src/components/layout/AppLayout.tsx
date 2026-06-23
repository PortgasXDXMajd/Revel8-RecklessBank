import { Outlet } from 'react-router-dom';
import Banner from '../Banner';

export default function AppLayout() {
  return (
    <div className="mx-auto max-w-[1180px] px-[22px] pb-[60px] pt-7">
      <header className="mb-[22px] flex flex-wrap items-center justify-between gap-6 border-b border-line pb-[18px]">
        <div className="flex items-center gap-4">
          <span className="grid h-[54px] w-[54px] place-items-center rounded-[14px] bg-accent text-[18px] font-extrabold tracking-tighter text-[#1a0d02] shadow-[0_0_28px_-8px_var(--color-accent)]">
            F&amp;R
          </span>
          <div className="flex flex-col gap-[4px]">
            <h1 className="m-0 text-[22px] tracking-tight">Fast &amp; Reckless Bank</h1>
            <span className="flex items-center gap-[6px] font-mono text-[11px] uppercase tracking-[2px] text-muted">
              <span className="inline-block h-[7px] w-[7px] animate-pulse rounded-full bg-pos" />
              live ledger
            </span>
          </div>
        </div>
      </header>

      <Banner />
      <Outlet />
    </div>
  );
}
