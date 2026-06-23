package com.fastreckless.bank.domain.exception;

public class InsufficientFundsException extends BankException {

    public InsufficientFundsException(long accountId) {
        super("Account " + accountId + " has insufficient funds");
    }
}
