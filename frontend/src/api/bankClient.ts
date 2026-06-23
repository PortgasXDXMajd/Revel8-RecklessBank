// Thin fetch client used by the load-test benchmark, which needs raw timing
// control. UI data flows through RTK Query (apiSlice) instead.
import type { AccountDetail, CreateAccountArgs, TransferArgs } from '../types';

async function request<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(new URL(path, window.location.origin), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message =
      (data && typeof data === 'object' && 'error' in data && (data as { error?: string }).error) ||
      `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export const bankClient = {
  createAccount: ({ owner, initialBalance }: CreateAccountArgs) =>
    request<AccountDetail>('/api/accounts', { owner, initialBalance }),
  transfer: ({ id, toAccountId, amount }: TransferArgs) =>
    request<AccountDetail>(`/api/accounts/${id}/transfer`, { toAccountId, amount }),
};
