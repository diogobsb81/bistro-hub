package com.restaurante.application.dto.cardapio;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data public class SalvarOpcaoGrupoRequest {
    @NotBlank private String nome;
    private Boolean obrigatorio = false;
    private Boolean multiplo = false;
    private List<ItemRequest> itens;

    @Data public static class ItemRequest {
        @NotBlank private String nome;
        private BigDecimal precoAdicional = BigDecimal.ZERO;
    }
}
