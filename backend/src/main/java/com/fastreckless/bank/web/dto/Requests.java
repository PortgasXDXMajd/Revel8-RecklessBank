package com.fastreckless.bank.web.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

/** Inbound request payloads. */
public final class Requests {

    private Requests() {
    }

    public record CreateAccount(
            @NotBlank String owner,
            @DecimalMin("0.00") BigDecimal initialBalance) {
    }

    public record Amount(
            @NotNull @DecimalMin(value = "0.00", inclusive = false) BigDecimal amount) {
    }

    public record Transfer(
            @NotNull Long toAccountId,
            @NotNull @DecimalMin(value = "0.00", inclusive = false) BigDecimal amount) {
    }
}
