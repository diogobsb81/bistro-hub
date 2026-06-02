package com.restaurante.application.dto.estoque;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
@Data public class ReceitaItemRequest { @NotNull private Long ingredienteId; @NotNull @DecimalMin("0.001") private BigDecimal quantidadeNecessaria; }
