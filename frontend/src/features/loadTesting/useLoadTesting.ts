import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { bankClient } from '../../api/bankClient';
import { apiSlice } from '../../api/apiSlice';
import { flash, showError } from '../ui/uiSlice';
import { randomOwner, randomBalance, randomAmount, randomIndex } from '../../lib/random';
import { extractApiError } from '../../lib/apiError';
import { setBusy, addResult, selectBusyTask, selectPerfResults } from './loadTestingSlice';

const SEED_ACCOUNTS = 50;

export function useLoadTesting() {
  const dispatch = useAppDispatch();
  const busyTask = useAppSelector(selectBusyTask);
  const results = useAppSelector(selectPerfResults);

  const refreshList = () =>
    dispatch(apiSlice.util.invalidateTags([{ type: 'Account', id: 'LIST' }]));

  // Seed N random accounts concurrently and record how long it took.
  const seedAccounts = async (n = SEED_ACCOUNTS) => {
    dispatch(setBusy('seed'));
    try {
      const start = performance.now();
      const settled = await Promise.allSettled(
        Array.from({ length: n }, () =>
          bankClient.createAccount({ owner: randomOwner(), initialBalance: randomBalance() })),
      );
      const ms = performance.now() - start;
      const ok = settled.filter((r) => r.status === 'fulfilled').length;
      dispatch(addResult({ label: `Seed ${n} accounts`, ms, count: n, ok, failed: n - ok, at: new Date() }));
      dispatch(flash(`Seeded ${ok}/${n} accounts in ${ms.toFixed(0)} ms`));
      refreshList();
    } catch (e) {
      dispatch(showError(extractApiError(e)));
    } finally {
      dispatch(setBusy(null));
    }
  };

  // Fire N random transfers between random account pairs, concurrently, and time it.
  // Insufficient-funds rejections are expected under load and counted as failed.
  const randomTransfers = async (n: number) => {
    dispatch(setBusy('transfer'));
    try {
      const list = await dispatch(apiSlice.endpoints.listAccounts.initiate(undefined)).unwrap();
      if (list.length < 2) {
        dispatch(showError('Need at least 2 accounts — seed the bank first.'));
        return;
      }
      const start = performance.now();
      const settled = await Promise.allSettled(
        Array.from({ length: n }, () => {
          const from = list[randomIndex(list.length)];
          let to = list[randomIndex(list.length)];
          while (to.id === from.id) to = list[randomIndex(list.length)];
          return bankClient.transfer({ id: from.id, toAccountId: to.id, amount: randomAmount() });
        }),
      );
      const ms = performance.now() - start;
      const ok = settled.filter((r) => r.status === 'fulfilled').length;
      dispatch(addResult({ label: `${n} random transfers`, ms, count: n, ok, failed: n - ok, at: new Date() }));
      dispatch(flash(`${ok}/${n} transfers in ${ms.toFixed(0)} ms (${Math.round((n / ms) * 1000)} ops/s)`));
      refreshList();
    } catch (e) {
      dispatch(showError(extractApiError(e)));
    } finally {
      dispatch(setBusy(null));
    }
  };

  return { busyTask, results, seedAccounts, randomTransfers };
}
