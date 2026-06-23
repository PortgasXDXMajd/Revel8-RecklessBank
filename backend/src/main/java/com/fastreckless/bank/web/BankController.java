package com.fastreckless.bank.web;

import com.fastreckless.bank.application.BankService;
import com.fastreckless.bank.domain.Account;
import com.fastreckless.bank.domain.Money;
import com.fastreckless.bank.web.dto.Requests;
import com.fastreckless.bank.web.dto.Responses;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Inbound web adapter. Translates HTTP to use-case calls on {@link BankService} and
 * maps domain objects to response DTOs. It holds no business logic.
 */
@RestController
@RequestMapping("/api")
public class BankController {

    private final BankService bank;

    public BankController(BankService bank) {
        this.bank = bank;
    }

    @GetMapping("/accounts")
    public List<Responses.AccountView> list() {
        return bank.listAccounts().stream().map(Responses.AccountView::of).toList();
    }

    @PostMapping("/accounts")
    @ResponseStatus(HttpStatus.CREATED)
    public Responses.AccountDetail create(@Valid @RequestBody Requests.CreateAccount body) {
        long initial = body.initialBalance() == null ? 0L : Money.toCents(body.initialBalance());
        Account account = bank.createAccount(body.owner(), initial);
        return Responses.AccountDetail.of(account, List.of());
    }

    @GetMapping("/accounts/{id}")
    public Responses.AccountDetail get(@PathVariable long id) {
        return detailOf(bank.getAccount(id));
    }

    @GetMapping("/accounts/{id}/transfers")
    public List<Responses.TransferView> transfers(@PathVariable long id) {
        // Already newest-first from the ledger.
        return bank.recentTransfers(id).stream().map(Responses.TransferView::of).toList();
    }

    @PostMapping("/accounts/{id}/deposit")
    public Responses.AccountDetail deposit(@PathVariable long id,
                                           @Valid @RequestBody Requests.Amount body) {
        return detailOf(bank.deposit(id, Money.toCents(body.amount())));
    }

    @PostMapping("/accounts/{id}/withdraw")
    public Responses.AccountDetail withdraw(@PathVariable long id,
                                            @Valid @RequestBody Requests.Amount body) {
        return detailOf(bank.withdraw(id, Money.toCents(body.amount())));
    }

    @PostMapping("/accounts/{id}/transfer")
    public Responses.AccountDetail transfer(@PathVariable long id,
                                            @Valid @RequestBody Requests.Transfer body) {
        return detailOf(bank.transfer(id, body.toAccountId(), Money.toCents(body.amount())));
    }

    private Responses.AccountDetail detailOf(Account account) {
        return Responses.AccountDetail.of(account, bank.recentTransfers(account.getId()));
    }
}
