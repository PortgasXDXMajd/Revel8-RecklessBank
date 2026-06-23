package com.fastreckless.bank.infrastructure.persistence.inmemory;

import com.fastreckless.bank.application.port.AccountRepository;
import com.fastreckless.bank.domain.Account;
import com.fastreckless.bank.domain.Transfer;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Supplier;

@Repository
public class InMemoryAccountRepository implements AccountRepository {

    private static final class Row {
        final long id;
        final String owner;
        volatile long balanceCents;
        final ReentrantLock lock = new ReentrantLock();
        final TransferLedger ledger = new TransferLedger();

        Row(long id, String owner, long balanceCents) {
            this.id = id;
            this.owner = owner;
            this.balanceCents = balanceCents;
        }

        Account toDomain() {
            return new Account(id, owner, balanceCents);
        }
    }

    private final ConcurrentHashMap<Long, Row> rows = new ConcurrentHashMap<>();
    private final AtomicLong accountIds = new AtomicLong(1000);
    private final AtomicLong transferIds = new AtomicLong(0);

    @Override
    public Account create(String owner, long initialCents) {
        long id = accountIds.incrementAndGet();
        Row row = new Row(id, owner, initialCents);
        rows.put(id, row);
        return row.toDomain();
    }

    @Override
    public Optional<Account> findById(long id) {
        Row row = rows.get(id);
        return row == null ? Optional.empty() : Optional.of(row.toDomain());
    }

    @Override
    public Collection<Account> findAll() {
        List<Account> out = new ArrayList<>(rows.size());
        for (Row row : rows.values()) {
            out.add(row.toDomain());
        }
        return out;
    }

    @Override
    public void save(Account account) {
        Row row = rows.get(account.getId());
        if (row != null) {
            // Atomic single-field publish; the enclosing inTransaction serialises writers.
            row.balanceCents = account.getBalanceCents();
        }
    }

    @Override
    public Transfer appendTransfer(long fromId, long toId, long cents) {
        Transfer transfer = new Transfer(transferIds.incrementAndGet(), fromId, toId, cents, Instant.now());
        Row from = rows.get(fromId);
        if (from != null) {
            from.lock.lock();
            try {
                from.ledger.record(transfer);
            } finally {
                from.lock.unlock();
            }
        }
        return transfer;
    }

    @Override
    public List<Transfer> recentTransfers(long accountId) {
        Row row = rows.get(accountId);
        if (row == null) {
            return List.of();
        }
        row.lock.lock();
        try {
            return row.ledger.recentDescending();
        } finally {
            row.lock.unlock();
        }
    }

    @Override
    public <T> T inTransaction(Collection<Long> accountIds, Supplier<T> work) {
        // Lock only the accounts that exist, in ascending-id order to prevent deadlock.
        List<Row> toLock = accountIds.stream()
                .distinct()
                .map(rows::get)
                .filter(r -> r != null)
                .sorted((a, b) -> Long.compare(a.id, b.id))
                .toList();

        for (Row row : toLock) {
            row.lock.lock();
        }
        try {
            return work.get();
        } finally {
            // Unlock in reverse acquisition order.
            for (int i = toLock.size() - 1; i >= 0; i--) {
                toLock.get(i).lock.unlock();
            }
        }
    }
}
