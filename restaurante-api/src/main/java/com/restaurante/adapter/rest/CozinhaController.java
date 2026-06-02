package com.restaurante.adapter.rest;
import com.restaurante.application.dto.cozinha.*;
import com.restaurante.application.service.CozinhaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/cozinha") @RequiredArgsConstructor @Tag(name = "Cozinha KDS")
public class CozinhaController {
    private final CozinhaService cozinhaService;
    @GetMapping("/pedidos") @Operation(summary = "Listar pedidos ativos para a cozinha") public ResponseEntity<List<ItemCozinhaResponse>> listar() { return ResponseEntity.ok(cozinhaService.listarPedidosCozinha()); }
    @PatchMapping("/itens/{id}/status") @Operation(summary = "Atualizar status de um item") public ResponseEntity<ItemCozinhaResponse> atualizarStatus(@PathVariable Long id, @Valid @RequestBody AtualizarStatusItemRequest request) { return ResponseEntity.ok(cozinhaService.atualizarStatus(id, request)); }
}
