package com.restaurante.application.dto.cardapio;
import lombok.Data;
import java.util.List;

@Data public class OpcaoGrupoDTO {
    private Long id;
    private String nome;
    private Boolean obrigatorio;
    private Boolean multiplo;
    private List<OpcaoItemDTO> itens;
}
