package com.restaurante.application.dto.pagamento;
import com.restaurante.domain.enums.MetodoPagamento;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
@Data public class RegistrarPagamentoRequest { @NotNull private MetodoPagamento metodo; @NotNull @DecimalMin("0.01") private BigDecimal valor; private BigDecimal troco = BigDecimal.ZERO; }
