package com.restaurante.application.dto.pagamento;
import com.restaurante.domain.enums.MetodoPagamento;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Data public class PagamentoResponse {
    private Long id;
    private Long comandaId;
    private MetodoPagamento metodo;
    private BigDecimal valor;
    private BigDecimal troco;
    private LocalDateTime criadoEm;
}
