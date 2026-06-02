package com.restaurante.adapter.rest;
import com.restaurante.application.dto.auth.*;
import com.restaurante.application.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/auth") @RequiredArgsConstructor @Tag(name = "Autenticacao")
public class AuthController {
    private final AuthService authService;
    @PostMapping("/login") @Operation(summary = "Login - retorna JWT token")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) { return ResponseEntity.ok(authService.login(request)); }
}
