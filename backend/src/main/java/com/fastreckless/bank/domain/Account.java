package com.fastreckless.bank.domain;

import com.fastreckless.bank.domain.exception.InsufficientFundsException;

public final class Account {

    private final long id;
    private final String owner;
    private long balanceCents;

    public Account(long id, String owner, long balanceCents) {
        this.id = id;
        this.owner = owner;
        this.balanceCents = balanceCents;
    }

    /** Add funds. The amount is assumed already validated as positive by the caller. */
    public void deposit(long cents) {
        balanceCents += cents;
    }

    /**
     * Remove funds, enforcing the core account invariant: a balance may never go
     * negative.
     *
     * @throws InsufficientFundsException if the account cannot cover the amount
     */
    public void withdraw(long cents) {
        if (balanceCents < cents) {
            throw new InsufficientFundsException(id);
        }
        balanceCents -= cents;
    }

    public long getId() {
        return id;
    }

    public String getOwner() {
        return owner;
    }

    public long getBalanceCents() {
        return balanceCents;
    }
}
