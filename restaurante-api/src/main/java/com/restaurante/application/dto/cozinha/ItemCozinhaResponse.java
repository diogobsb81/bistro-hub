package com.restaurante.application.dto.cozinha;
import com.restaurante.domain.enums.StatusItem;
import lombok.Data;
import java.time.LocalDateTime;
@Data public class ItemCozinhaResponse { private Long id; private Long comandaId; private Integer mesaNumero; private String produtoNome; private Integer quantidade; private String observacao; private StatusItem status; private LocalDateTime enviadoCozinhaEm; private LocalDateTime criadoEm; }
