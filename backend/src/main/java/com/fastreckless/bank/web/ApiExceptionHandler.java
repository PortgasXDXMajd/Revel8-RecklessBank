package com.fastreckless.bank.web;

import com.fastreckless.bank.domain.exception.AccountNotFoundException;
import com.fastreckless.bank.domain.exception.BankException;
import com.fastreckless.bank.domain.exception.InsufficientFundsException;
import com.fastreckless.bank.web.dto.Responses;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(AccountNotFoundException.class)
    public ResponseEntity<Responses.ApiError> notFound(AccountNotFoundException e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new Responses.ApiError(e.getMessage()));
    }

    @ExceptionHandler(InsufficientFundsException.class)
    public ResponseEntity<Responses.ApiError> insufficient(InsufficientFundsException e) {
        return ResponseEntity.unprocessableEntity().body(new Responses.ApiError(e.getMessage()));
    }

    @ExceptionHandler(BankException.class)
    public ResponseEntity<Responses.ApiError> bad(BankException e) {
        return ResponseEntity.badRequest().body(new Responses.ApiError(e.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Responses.ApiError> invalid(MethodArgumentNotValidException e) {
        String msg = e.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(f -> f.getField() + " " + f.getDefaultMessage())
                .orElse("Invalid request");
        return ResponseEntity.badRequest().body(new Responses.ApiError(msg));
    }
}
