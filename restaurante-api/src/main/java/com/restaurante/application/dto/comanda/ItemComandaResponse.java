package com.restaurante.application.dto.comanda;
import com.restaurante.domain.enums.StatusItem;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Data public class ItemComandaResponse { private Long id; private Long produtoId; private String produtoNome; private Integer quantidade; private BigDecimal precoUnitario; private BigDecimal subtotal; private String observacao; private StatusItem status; private LocalDateTime enviadoCozinhaEm; private LocalDateTime prontoEm; private LocalDateTime entregueEm; private LocalDateTime criadoEm; }
