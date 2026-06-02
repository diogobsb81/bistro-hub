package com.restaurante.adapter.rest;
import com.restaurante.application.dto.relatorio.RelatorioResponse;
import com.restaurante.application.service.RelatorioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;

@RestController @RequestMapping("/admin/relatorios") @RequiredArgsConstructor @Tag(name = "Relatorios")
@PreAuthorize("hasAnyRole('ADMIN','GERENTE')")
public class RelatorioController {

    private final RelatorioService relatorioService;

    @GetMapping
    @Operation(summary = "Gerar relatorio de faturamento por periodo")
    public ResponseEntity<RelatorioResponse> gerar(
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim) {
        return ResponseEntity.ok(relatorioService.gerar(inicio, fim));
    }
}
