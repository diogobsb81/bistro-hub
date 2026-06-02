package com.restaurante.application.service;
import com.restaurante.application.dto.auth.*;
import com.restaurante.exception.RestauranteException;
import com.restaurante.infrastructure.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.*;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

@Service @RequiredArgsConstructor
public class AuthService {
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserDetailsService userDetailsService;

    public LoginResponse login(LoginRequest request) {
        try {
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(request.getEmail(), request.getSenha()));
        } catch (AuthenticationException e) {
            throw new RestauranteException("Email ou senha invalidos", HttpStatus.UNAUTHORIZED);
        }
        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getEmail());
        String token = jwtTokenProvider.generateToken(userDetails);
        var usuario = (com.restaurante.domain.entity.Usuario) userDetails;
        return new LoginResponse(token, usuario.getNome(), usuario.getEmail(), usuario.getPerfil().name());
    }
}
