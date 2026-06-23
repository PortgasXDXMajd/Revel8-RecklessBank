package com.fastreckless.bank.infrastructure.persistence.inmemory;

import com.fastreckless.bank.domain.Transfer;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class TransferLedgerTest {

    private static Transfer t(long id) {
        return new Transfer(id, 1, 2, 100, Instant.ofEpochMilli(id));
    }

    @Test
    void keepsOnlyLast50AndReturnsNewestFirst() {
        TransferLedger ledger = new TransferLedger();
        for (long i = 1; i <= 120; i++) {
            ledger.record(t(i));
        }

        List<Transfer> recent = ledger.recentDescending();

        assertEquals(50, recent.size());
        // Newest first: ids 120, 119, ... 71.
        assertEquals(120, recent.get(0).id());
        assertEquals(71, recent.get(49).id());
    }

    @Test
    void handlesFewerThanCapacity() {
        TransferLedger ledger = new TransferLedger();
        ledger.record(t(1));
        ledger.record(t(2));
        ledger.record(t(3));

        List<Transfer> recent = ledger.recentDescending();

        assertEquals(List.of(3L, 2L, 1L),
                recent.stream().map(Transfer::id).toList());
    }
}
