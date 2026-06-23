package com.fastreckless.bank.application;

import com.fastreckless.bank.application.port.AccountRepository;
import com.fastreckless.bank.domain.Account;
import com.fastreckless.bank.domain.Transfer;
import com.fastreckless.bank.domain.exception.AccountNotFoundException;
import com.fastreckless.bank.domain.exception.BankException;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.List;

@Service
public class BankService {

    private final AccountRepository accounts;

    public BankService(AccountRepository accounts) {
        this.accounts = accounts;
    }

    public Account createAccount(String owner, long initialCents) {
        if (owner == null || owner.isBlank()) {
            throw new BankException("Account owner is required");
        }
        if (initialCents < 0) {
            throw new BankException("Initial balance cannot be negative");
        }
        return accounts.create(owner.trim(), initialCents);
    }

    public Account getAccount(long id) {
        return require(id);
    }

    public Collection<Account> listAccounts() {
        return accounts.findAll();
    }

    public List<Transfer> recentTransfers(long id) {
        require(id); // 404 if the account does not exist
        return accounts.recentTransfers(id);
    }

    public Account deposit(long id, long cents) {
        requirePositive(cents);
        return accounts.inTransaction(List.of(id), () -> {
            Account account = require(id);
            account.deposit(cents);
            accounts.save(account);
            return account;
        });
    }

    public Account withdraw(long id, long cents) {
        requirePositive(cents);
        return accounts.inTransaction(List.of(id), () -> {
            Account account = require(id);
            account.withdraw(cents);
            accounts.save(account);
            return account;
        });
    }

    public Account transfer(long fromId, long toId, long cents) {
        requirePositive(cents);
        if (fromId == toId) {
            throw new BankException("Cannot transfer to the same account");
        }
        return accounts.inTransaction(List.of(fromId, toId), () -> {
            Account from = require(fromId);
            Account to = require(toId);
            from.withdraw(cents); // enforces the no-negative-balance invariant
            to.deposit(cents);
            accounts.save(from);
            accounts.save(to);
            accounts.appendTransfer(fromId, toId, cents);
            return from;
        });
    }

    private Account require(long id) {
        return accounts.findById(id).orElseThrow(() -> new AccountNotFoundException(id));
    }

    private static void requirePositive(long cents) {
        if (cents <= 0) {
            throw new BankException("Amount must be greater than zero");
        }
    }
}
