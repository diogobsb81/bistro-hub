package com.restaurante.exception;
import org.springframework.http.HttpStatus;

public class RestauranteException extends RuntimeException {
    private final HttpStatus status;
    public RestauranteException(String message, HttpStatus status) { super(message); this.status = status; }
    public static RestauranteException notFound(String entity) { return new RestauranteException(entity + " nao encontrado(a)", HttpStatus.NOT_FOUND); }
    public static RestauranteException badRequest(String message) { return new RestauranteException(message, HttpStatus.BAD_REQUEST); }
    public static RestauranteException conflict(String message) { return new RestauranteException(message, HttpStatus.CONFLICT); }
    public HttpStatus getStatus() { return status; }
}
