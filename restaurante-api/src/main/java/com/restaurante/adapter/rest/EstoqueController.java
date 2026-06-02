package com.restaurante.adapter.rest;
import com.restaurante.application.dto.estoque.*;
import com.restaurante.application.service.EstoqueService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/estoque") @RequiredArgsConstructor @Tag(name = "Estoque")
public class EstoqueController {
    private final EstoqueService estoqueService;
    @GetMapping("/ingredientes") @Operation(summary = "Listar ingredientes com estoque") public ResponseEntity<List<IngredienteResponse>> listarIngredientes() { return ResponseEntity.ok(estoqueService.listarIngredientes()); }
    @PostMapping("/ingredientes/{id}/entrada") @PreAuthorize("hasAnyRole('ADMIN','GERENTE')") @Operation(summary = "Registrar entrada de estoque") public ResponseEntity<IngredienteResponse> entrada(@PathVariable Long id, @Valid @RequestBody EntradaEstoqueRequest request) { return ResponseEntity.ok(estoqueService.entradaEstoque(id, request)); }
    @GetMapping("/alertas") @Operation(summary = "Listar alertas de estoque abertos") public ResponseEntity<List<AlertaEstoqueResponse>> listarAlertas() { return ResponseEntity.ok(estoqueService.listarAlertasAbertos()); }
    @PatchMapping("/alertas/{id}/resolver") @PreAuthorize("hasAnyRole('ADMIN','GERENTE')") @Operation(summary = "Resolver alerta de estoque") public ResponseEntity<Void> resolverAlerta(@PathVariable Long id) { estoqueService.resolverAlerta(id); return ResponseEntity.noContent().build(); }
    @GetMapping("/receitas/{produtoId}") @Operation(summary = "Ver receita de um produto") public ResponseEntity<List<ReceitaItemRequest>> verReceita(@PathVariable Long produtoId) { return ResponseEntity.ok(estoqueService.listarReceita(produtoId)); }
}
