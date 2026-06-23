import { useState } from 'react';
import { useCreateAccountMutation } from '../api/apiSlice';
import { useAppDispatch } from '../app/hooks';
import { flash, showError } from '../features/ui/uiSlice';
import { extractApiError } from '../lib/apiError';

const fieldLabel = 'text-[11px] uppercase tracking-[1px] text-muted';
const inputBase =
  'w-full rounded-[9px] border border-line bg-panel-2 px-3 py-[10px] text-sm text-text outline-none focus:border-accent-2';

export default function CreateAccountForm() {
  const [owner, setOwner] = useState('');
  const [initial, setInitial] = useState('0.00');
  const [createAccount] = useCreateAccountMutation();
  const dispatch = useAppDispatch();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!owner.trim()) return;
    try {
      await createAccount({ owner: owner.trim(), initialBalance: initial === '' ? '0' : initial }).unwrap();
      dispatch(flash(`Account for ${owner.trim()} opened`));
      setOwner('');
      setInitial('0.00');
    } catch (err) {
      dispatch(showError(extractApiError(err)));
    }
  };

  return (
    <form onSubmit={submit} className="rounded-card border border-line bg-panel p-[18px]">
      <h2 className="mb-[14px] text-base tracking-tight">Open account</h2>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-[160px] flex-[2] flex-col gap-[6px]">
          <span className={fieldLabel}>Account owner</span>
          <input
            className={inputBase}
            placeholder="e.g. Alice"
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
          />
        </label>
        <label className="flex min-w-[160px] flex-1 flex-col gap-[6px]">
          <span className={fieldLabel}>Initial balance (€)</span>
          <div className="relative flex items-center">
            <span className="pointer-events-none absolute left-3 font-semibold text-muted">€</span>
            <input
              className={`${inputBase} pl-[26px]`}
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={initial}
              onChange={(e) => setInitial(e.target.value)}
            />
          </div>
        </label>
        <button
          type="submit"
          className="h-[41px] cursor-pointer rounded-[9px] bg-accent px-4 font-bold text-[#1a0d02] transition hover:brightness-110 disabled:opacity-50"
        >
          Create
        </button>
      </div>
    </form>
  );
}
