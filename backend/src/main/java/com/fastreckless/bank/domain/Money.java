package com.fastreckless.bank.domain;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class Money {

    private static final BigDecimal MINOR_PER_MAJOR = BigDecimal.valueOf(100);

    private Money() {
    }

    /** Convert a decimal amount (e.g. 12.34) into minor units (1234). */
    public static long toCents(BigDecimal amount) {
        if (amount == null) {
            throw new IllegalArgumentException("amount is required");
        }
        return amount.movePointRight(2).setScale(0, RoundingMode.HALF_EVEN).longValueExact();
    }

    /** Convert minor units (1234) back into a decimal amount (12.34). */
    public static BigDecimal toDecimal(long cents) {
        return BigDecimal.valueOf(cents).divide(MINOR_PER_MAJOR);
    }
}
