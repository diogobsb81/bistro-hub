package com.restaurante.adapter.rest;
import com.restaurante.application.dto.pagamento.*;
import com.restaurante.application.service.PagamentoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/comandas") @RequiredArgsConstructor @Tag(name = "Pagamentos")
public class PagamentoController {
    private final PagamentoService pagamentoService;

    @PostMapping("/{id}/pagamento")
    @Operation(summary = "Registrar pagamento de uma comanda")
    public ResponseEntity<PagamentoResponse> registrar(@PathVariable Long id, @Valid @RequestBody RegistrarPagamentoRequest request) {
        return ResponseEntity.ok(pagamentoService.registrar(id, request));
    }

    @GetMapping("/{id}/pagamentos")
    @Operation(summary = "Listar pagamentos de uma comanda")
    public ResponseEntity<List<PagamentoResponse>> listar(@PathVariable Long id) {
        return ResponseEntity.ok(pagamentoService.listarPorComanda(id));
    }
}
