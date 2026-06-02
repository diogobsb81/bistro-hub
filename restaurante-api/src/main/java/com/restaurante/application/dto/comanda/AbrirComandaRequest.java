package com.restaurante.application.dto.comanda;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
@Data public class AbrirComandaRequest { @NotNull private Long mesaId; private String nomeCliente; private String observacao; }
