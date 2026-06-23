package com.fastreckless.bank.domain;

import java.time.Instant;


public record Transfer(long id, long fromAccountId, long toAccountId, long amountCents, Instant at) {
}
