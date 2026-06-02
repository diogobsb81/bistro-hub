package com.restaurante.adapter.rest;
import com.restaurante.application.dto.comanda.*;
import com.restaurante.application.service.ComandaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/comandas") @RequiredArgsConstructor @Tag(name = "Comandas")
public class ComandaController {
    private final ComandaService comandaService;
    @GetMapping @Operation(summary = "Listar comandas abertas") public ResponseEntity<List<ComandaResponse>> listarAbertas() { return ResponseEntity.ok(comandaService.listarAbertas()); }
    @GetMapping("/historico") @Operation(summary = "Historico de comandas fechadas") public ResponseEntity<List<ComandaResponse>> historico(@RequestParam(defaultValue = "0") int page) { return ResponseEntity.ok(comandaService.historico(page)); }
    @GetMapping("/{id}") @Operation(summary = "Buscar comanda por ID") public ResponseEntity<ComandaResponse> buscar(@PathVariable Long id) { return ResponseEntity.ok(comandaService.buscarPorId(id)); }
    @GetMapping("/mesa/{mesaId}") @Operation(summary = "Buscar comanda aberta por mesa") public ResponseEntity<ComandaResponse> buscarPorMesa(@PathVariable Long mesaId) { return ResponseEntity.ok(comandaService.buscarPorMesa(mesaId)); }
    @PostMapping @Operation(summary = "Abrir nova comanda") public ResponseEntity<ComandaResponse> abrir(@Valid @RequestBody AbrirComandaRequest request, Authentication auth) { return ResponseEntity.ok(comandaService.abrirComanda(request, auth.getName())); }
    @PostMapping("/{id}/itens") @Operation(summary = "Adicionar item a comanda") public ResponseEntity<ComandaResponse> adicionarItem(@PathVariable Long id, @Valid @RequestBody AdicionarItemRequest request) { return ResponseEntity.ok(comandaService.adicionarItem(id, request)); }
    @DeleteMapping("/{id}/itens/{itemId}") @Operation(summary = "Cancelar item da comanda") public ResponseEntity<ComandaResponse> cancelarItem(@PathVariable Long id, @PathVariable Long itemId) { return ResponseEntity.ok(comandaService.cancelarItemComRetorno(id, itemId)); }
    @PostMapping("/{id}/enviar") @Operation(summary = "Enviar itens para a cozinha") public ResponseEntity<ComandaResponse> enviarParaCozinha(@PathVariable Long id) { return ResponseEntity.ok(comandaService.enviarParaCozinha(id)); }
    @PostMapping("/{id}/fechar") @Operation(summary = "Fechar comanda") public ResponseEntity<ComandaResponse> fechar(@PathVariable Long id) { return ResponseEntity.ok(comandaService.fecharComanda(id)); }
    @PutMapping("/{id}/fechar") @Operation(summary = "Fechar comanda (PUT)") public ResponseEntity<ComandaResponse> fecharPut(@PathVariable Long id) { return ResponseEntity.ok(comandaService.fecharComanda(id)); }
}
