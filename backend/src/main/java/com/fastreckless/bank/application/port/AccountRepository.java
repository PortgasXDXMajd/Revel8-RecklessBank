package com.fastreckless.bank.application.port;

import com.fastreckless.bank.domain.Account;
import com.fastreckless.bank.domain.Transfer;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.function.Supplier;


public interface AccountRepository {

    Account create(String owner, long initialCents);
    Optional<Account> findById(long id);
    Collection<Account> findAll();
    void save(Account account);
    Transfer appendTransfer(long fromId, long toId, long cents);
    List<Transfer> recentTransfers(long accountId);
    <T> T inTransaction(Collection<Long> accountIds, Supplier<T> work);

    default void inTransaction(Collection<Long> accountIds, Runnable work) {
        inTransaction(accountIds, () -> {
            work.run();
            return null;
        });
    }
}
