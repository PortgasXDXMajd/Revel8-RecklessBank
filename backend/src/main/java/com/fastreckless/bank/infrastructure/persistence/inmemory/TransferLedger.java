package com.fastreckless.bank.infrastructure.persistence.inmemory;

import com.fastreckless.bank.domain.Transfer;

import java.util.ArrayList;
import java.util.List;


final class TransferLedger {

    static final int CAPACITY = 50;

    private final Transfer[] ring = new Transfer[CAPACITY];
    private int writeIndex = 0;
    private int size = 0;

    /** Record a transfer, overwriting the oldest one if the ledger is full. O(1). */
    void record(Transfer transfer) {
        ring[writeIndex] = transfer;
        writeIndex = (writeIndex + 1) % CAPACITY;
        if (size < CAPACITY) {
            size++;
        }
    }

    List<Transfer> recentDescending() {
        List<Transfer> out = new ArrayList<>(size);
        // The most recent entry sits just behind writeIndex; walk backwards.
        for (int i = 1; i <= size; i++) {
            int idx = (writeIndex - i + CAPACITY) % CAPACITY;
            out.add(ring[idx]);
        }
        return out;
    }

    int size() {
        return size;
    }
}
