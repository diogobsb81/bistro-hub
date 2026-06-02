package com.restaurante.application.service;
import com.restaurante.application.dto.usuario.*;
import com.restaurante.domain.entity.Usuario;
import com.restaurante.domain.repository.UsuarioRepository;
import com.restaurante.exception.RestauranteException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service @RequiredArgsConstructor
public class UsuarioService {
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional
    public UsuarioResponse criar(SalvarUsuarioRequest request) {
        if (usuarioRepository.existsByEmail(request.getEmail()))
            throw RestauranteException.conflict("Email ja cadastrado");
        if (request.getSenha() == null || request.getSenha().isBlank())
            throw RestauranteException.badRequest("Senha obrigatoria ao criar usuario");
        Usuario u = Usuario.builder()
            .nome(request.getNome()).email(request.getEmail())
            .senhaHash(passwordEncoder.encode(request.getSenha()))
            .perfil(request.getPerfil()).ativo(request.getAtivo()).build();
        return toResponse(usuarioRepository.save(u));
    }

    @Transactional
    public UsuarioResponse atualizar(Long id, SalvarUsuarioRequest request) {
        Usuario u = usuarioRepository.findById(id).orElseThrow(() -> RestauranteException.notFound("Usuario"));
        if (!u.getEmail().equals(request.getEmail()) && usuarioRepository.existsByEmail(request.getEmail()))
            throw RestauranteException.conflict("Email ja cadastrado");
        u.setNome(request.getNome());
        u.setEmail(request.getEmail());
        u.setPerfil(request.getPerfil());
        u.setAtivo(request.getAtivo());
        if (request.getSenha() != null && !request.getSenha().isBlank())
            u.setSenhaHash(passwordEncoder.encode(request.getSenha()));
        return toResponse(usuarioRepository.save(u));
    }

    @Transactional
    public void alternarAtivo(Long id) {
        Usuario u = usuarioRepository.findById(id).orElseThrow(() -> RestauranteException.notFound("Usuario"));
        u.setAtivo(!u.getAtivo());
        usuarioRepository.save(u);
    }

    private UsuarioResponse toResponse(Usuario u) {
        var r = new UsuarioResponse();
        r.setId(u.getId()); r.setNome(u.getNome()); r.setEmail(u.getEmail());
        r.setPerfil(u.getPerfil()); r.setAtivo(u.getAtivo()); r.setCriadoEm(u.getCriadoEm());
        return r;
    }
}
