package com.restaurante.application.dto.cardapio;
import lombok.Data;
import java.math.BigDecimal;

@Data public class OpcaoItemDTO {
    private Long id;
    private String nome;
    private BigDecimal precoAdicional;
}
