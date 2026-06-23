package com.fastreckless.bank.web.dto;

import com.fastreckless.bank.domain.Account;
import com.fastreckless.bank.domain.Money;
import com.fastreckless.bank.domain.Transfer;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/** Outbound response payloads. Balances/amounts are exposed as decimal numbers. */
public final class Responses {

    private Responses() {
    }

    public record AccountView(long id, String owner, BigDecimal balance) {
        public static AccountView of(Account a) {
            return new AccountView(a.getId(), a.getOwner(), Money.toDecimal(a.getBalanceCents()));
        }
    }

    public record TransferView(
            long id, long fromAccountId, long toAccountId, BigDecimal amount, Instant at) {
        public static TransferView of(Transfer t) {
            return new TransferView(
                    t.id(),
                    t.fromAccountId(),
                    t.toAccountId(),
                    Money.toDecimal(t.amountCents()),
                    t.at());
        }
    }

    public record AccountDetail(long id, String owner, BigDecimal balance, List<TransferView> recentTransfers) {
        public static AccountDetail of(Account a, List<Transfer> recentTransfers) {
            List<TransferView> transfers = recentTransfers.stream().map(TransferView::of).toList();
            return new AccountDetail(a.getId(), a.getOwner(), Money.toDecimal(a.getBalanceCents()), transfers);
        }
    }

    public record ApiError(String error) {
    }
}
