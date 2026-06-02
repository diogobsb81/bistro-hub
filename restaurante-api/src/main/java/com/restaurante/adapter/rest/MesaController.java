package com.restaurante.adapter.rest;
import com.restaurante.application.dto.mesa.*;
import com.restaurante.application.service.MesaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/mesas") @RequiredArgsConstructor @Tag(name = "Mesas")
public class MesaController {
    private final MesaService mesaService;
    @GetMapping @Operation(summary = "Listar todas as mesas") public ResponseEntity<List<MesaResponse>> listar() { return ResponseEntity.ok(mesaService.listarTodas()); }
    @GetMapping("/{id}") @Operation(summary = "Buscar mesa por ID") public ResponseEntity<MesaResponse> buscar(@PathVariable Long id) { return ResponseEntity.ok(mesaService.buscarPorId(id)); }
    @PutMapping("/{id}/status") @Operation(summary = "Atualizar status da mesa") public ResponseEntity<MesaResponse> atualizarStatus(@PathVariable Long id, @Valid @RequestBody AtualizarStatusMesaRequest request) { return ResponseEntity.ok(mesaService.atualizarStatus(id, request)); }
    @PutMapping("/{id}") @PreAuthorize("hasAnyRole('ADMIN','GERENTE')") @Operation(summary = "Editar capacidade e ativo da mesa") public ResponseEntity<MesaResponse> editar(@PathVariable Long id, @Valid @RequestBody EditarMesaRequest request) { return ResponseEntity.ok(mesaService.editar(id, request)); }
}
