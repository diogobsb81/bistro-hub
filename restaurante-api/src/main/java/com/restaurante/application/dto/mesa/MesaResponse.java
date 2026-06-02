package com.restaurante.application.dto.mesa;
import com.restaurante.application.dto.comanda.ComandaResponse;
import com.restaurante.domain.enums.StatusMesa;
import lombok.Data;
@Data public class MesaResponse {
    private Long id; private Integer numero; private Integer capacidade;
    private StatusMesa status; private Boolean ativo;
    private ComandaResponse comandaAtiva;
}
