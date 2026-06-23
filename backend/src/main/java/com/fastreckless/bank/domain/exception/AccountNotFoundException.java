package com.fastreckless.bank.domain.exception;

public class AccountNotFoundException extends BankException {

    public AccountNotFoundException(long id) {
        super("Account " + id + " not found");
    }
}
