package com.restaurante.application.dto.comanda;
import com.restaurante.domain.enums.StatusComanda;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
@Data public class ComandaResponse { private Long id; private Long mesaId; private Integer mesaNumero; private Long garcomId; private String garcomNome; private String nomeCliente; private StatusComanda status; private String observacao; private BigDecimal total; private List<ItemComandaResponse> itens; private LocalDateTime aberturaEm; private LocalDateTime fechamentoEm; }
