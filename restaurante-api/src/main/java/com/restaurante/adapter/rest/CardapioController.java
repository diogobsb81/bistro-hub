package com.restaurante.adapter.rest;
import com.restaurante.application.dto.cardapio.*;
import com.restaurante.application.service.CardapioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequiredArgsConstructor @Tag(name = "Cardapio")
public class CardapioController {
    private final CardapioService cardapioService;
    @GetMapping("/cardapio") @Operation(summary = "Listar cardapio disponivel (publico)") public ResponseEntity<List<ProdutoResponse>> listarCardapio() { return ResponseEntity.ok(cardapioService.listarCardapio()); }
    @GetMapping("/cardapio/produtos") @Operation(summary = "Listar produtos disponiveis") public ResponseEntity<List<ProdutoResponse>> listarProdutos() { return ResponseEntity.ok(cardapioService.listarCardapio()); }
    @GetMapping("/cardapio/categorias") @Operation(summary = "Listar categorias") public ResponseEntity<List<CategoriaResponse>> listarCategorias() { return ResponseEntity.ok(cardapioService.listarCategorias()); }
    @GetMapping("/admin/produtos") @PreAuthorize("hasAnyRole('ADMIN','GERENTE')") @Operation(summary = "Listar todos os produtos (admin)") public ResponseEntity<List<ProdutoResponse>> listarAdmin() { return ResponseEntity.ok(cardapioService.listarProdutosAdmin()); }
    @PostMapping("/admin/produtos") @PreAuthorize("hasAnyRole('ADMIN','GERENTE')") @Operation(summary = "Criar produto") public ResponseEntity<ProdutoResponse> criar(@Valid @RequestBody SalvarProdutoRequest request) { return ResponseEntity.ok(cardapioService.salvarProduto(request)); }
    @PutMapping("/admin/produtos/{id}") @PreAuthorize("hasAnyRole('ADMIN','GERENTE')") @Operation(summary = "Atualizar produto") public ResponseEntity<ProdutoResponse> atualizar(@PathVariable Long id, @Valid @RequestBody SalvarProdutoRequest request) { return ResponseEntity.ok(cardapioService.atualizarProduto(id, request)); }
    @DeleteMapping("/admin/produtos/{id}") @PreAuthorize("hasAnyRole('ADMIN','GERENTE')") @Operation(summary = "Deletar produto") public ResponseEntity<Void> deletar(@PathVariable Long id) { cardapioService.deletarProduto(id); return ResponseEntity.noContent().build(); }
    @PatchMapping("/admin/produtos/{id}/disponibilidade") @PreAuthorize("hasAnyRole('ADMIN','GERENTE')") @Operation(summary = "Alternar disponibilidade") public ResponseEntity<Void> alternarDisponibilidade(@PathVariable Long id) { cardapioService.alternarDisponibilidade(id); return ResponseEntity.noContent().build(); }
    @PutMapping("/admin/produtos/{id}/opcoes") @PreAuthorize("hasAnyRole('ADMIN','GERENTE')") @Operation(summary = "Salvar grupos de opcoes do produto") public ResponseEntity<ProdutoResponse> salvarOpcoes(@PathVariable Long id, @RequestBody List<SalvarOpcaoGrupoRequest> grupos) { return ResponseEntity.ok(cardapioService.salvarOpcaoGrupos(id, grupos)); }
}
