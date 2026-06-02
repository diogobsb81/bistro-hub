package com.restaurante.application.dto.estoque;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Data public class AlertaEstoqueResponse { private Long id; private Long ingredienteId; private String ingredienteNome; private String unidade; private BigDecimal nivelAtual; private BigDecimal nivelMinimo; private Boolean resolvido; private LocalDateTime criadoEm; private LocalDateTime resolvidoEm; }
