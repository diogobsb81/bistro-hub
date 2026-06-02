package com.restaurante.exception;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j @RestControllerAdvice
public class GlobalExceptionHandler {
    record ErrorResponse(LocalDateTime timestamp, int status, String error, Object details) {}

    @ExceptionHandler(RestauranteException.class)
    public ResponseEntity<ErrorResponse> handleRestauranteException(RestauranteException ex) {
        log.warn("RestauranteException: {}", ex.getMessage());
        return ResponseEntity.status(ex.getStatus()).body(new ErrorResponse(LocalDateTime.now(), ex.getStatus().value(), ex.getStatus().getReasonPhrase(), ex.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new LinkedHashMap<>();
        ex.getBindingResult().getAllErrors().forEach(e -> { String field = e instanceof FieldError fe ? fe.getField() : e.getObjectName(); errors.put(field, e.getDefaultMessage()); });
        return ResponseEntity.badRequest().body(new ErrorResponse(LocalDateTime.now(), 400, "Validation Error", errors));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneric(Exception ex) {
        log.error("Erro inesperado", ex);
        return ResponseEntity.internalServerError().body(new ErrorResponse(LocalDateTime.now(), 500, "Internal Server Error", ex.getMessage()));
    }
}
