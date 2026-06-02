package com.restaurante.adapter.rest;
import com.restaurante.application.dto.usuario.*;
import com.restaurante.application.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/admin/usuarios") @RequiredArgsConstructor @Tag(name = "Usuarios")
@PreAuthorize("hasAnyRole('ADMIN','GERENTE')")
public class UsuarioController {
    private final UsuarioService usuarioService;

    @GetMapping @Operation(summary = "Listar usuarios")
    public ResponseEntity<List<UsuarioResponse>> listar() { return ResponseEntity.ok(usuarioService.listar()); }

    @PostMapping @Operation(summary = "Criar usuario")
    public ResponseEntity<UsuarioResponse> criar(@Valid @RequestBody SalvarUsuarioRequest request) { return ResponseEntity.ok(usuarioService.criar(request)); }

    @PutMapping("/{id}") @Operation(summary = "Atualizar usuario")
    public ResponseEntity<UsuarioResponse> atualizar(@PathVariable Long id, @Valid @RequestBody SalvarUsuarioRequest request) { return ResponseEntity.ok(usuarioService.atualizar(id, request)); }

    @PatchMapping("/{id}/ativo") @Operation(summary = "Alternar ativo/inativo")
    public ResponseEntity<Void> alternarAtivo(@PathVariable Long id) { usuarioService.alternarAtivo(id); return ResponseEntity.noContent().build(); }
}
