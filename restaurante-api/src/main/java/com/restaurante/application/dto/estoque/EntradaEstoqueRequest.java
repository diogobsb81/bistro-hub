package com.restaurante.application.dto.estoque;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
@Data public class EntradaEstoqueRequest { @NotNull @DecimalMin("0.001") private BigDecimal quantidade; @Size(max=300) private String motivo; }
