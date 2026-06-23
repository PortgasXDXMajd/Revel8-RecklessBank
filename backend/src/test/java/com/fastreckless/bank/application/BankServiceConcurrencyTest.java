package com.fastreckless.bank.application;

import com.fastreckless.bank.domain.Account;
import com.fastreckless.bank.domain.Transfer;
import com.fastreckless.bank.domain.exception.InsufficientFundsException;
import com.fastreckless.bank.infrastructure.persistence.inmemory.InMemoryAccountRepository;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Correctness contract for the full stack: {@link BankService} business logic over
 * the in-memory {@link InMemoryAccountRepository}. Money must be conserved and no
 * balance may go negative, even under heavy concurrency.
 */
class BankServiceConcurrencyTest {

    private static BankService newBank() {
        return new BankService(new InMemoryAccountRepository());
    }

    @Test
    void moneyIsConservedUnderConcurrentTransfers() throws Exception {
        BankService bank = newBank();
        int n = 20;
        long start = 1_000_00L;
        long[] ids = new long[n];
        for (int i = 0; i < n; i++) {
            ids[i] = bank.createAccount("acc-" + i, start).getId();
        }
        long totalBefore = start * n;

        int threads = 16;
        int opsPerThread = 5000;
        ExecutorService pool = Executors.newFixedThreadPool(threads);
        for (int tIdx = 0; tIdx < threads; tIdx++) {
            pool.submit(() -> {
                var rnd = java.util.concurrent.ThreadLocalRandom.current();
                for (int i = 0; i < opsPerThread; i++) {
                    int a = rnd.nextInt(n);
                    int b = (a + 1 + rnd.nextInt(n - 1)) % n;
                    try {
                        bank.transfer(ids[a], ids[b], 1_00L);
                    } catch (InsufficientFundsException ignored) {
                        // expected occasionally; money must still balance
                    }
                }
            });
        }
        pool.shutdown();
        assertTrue(pool.awaitTermination(60, TimeUnit.SECONDS), "workload timed out");

        long totalAfter = bank.listAccounts().stream().mapToLong(Account::getBalanceCents).sum();
        assertEquals(totalBefore, totalAfter, "money not conserved");
        assertTrue(bank.listAccounts().stream().allMatch(a -> a.getBalanceCents() >= 0),
                "negative balance");
    }

    @Test
    void rejectsInsufficientFundsAndKeepsLedger() {
        BankService bank = newBank();
        Account a = bank.createAccount("alice", 100_00L);
        Account b = bank.createAccount("bob", 0L);

        bank.transfer(a.getId(), b.getId(), 40_00L);
        assertThrows(InsufficientFundsException.class,
                () -> bank.transfer(a.getId(), b.getId(), 1000_00L));

        assertEquals(60_00L, bank.getAccount(a.getId()).getBalanceCents());
        assertEquals(40_00L, bank.getAccount(b.getId()).getBalanceCents());

        List<Transfer> ledger = bank.recentTransfers(a.getId());
        assertEquals(1, ledger.size(), "only the successful outgoing transfer is recorded");
        assertEquals(b.getId(), ledger.get(0).toAccountId());
    }
}
