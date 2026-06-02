package com.restaurante.domain.entity;
import com.restaurante.domain.enums.MetodoPagamento;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity @Table(name = "pagamentos")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Pagamento {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "comanda_id", nullable = false) private Comanda comanda;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30) private MetodoPagamento metodo;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal valor;
    @Column(nullable = false, precision = 10, scale = 2) @Builder.Default private BigDecimal troco = BigDecimal.ZERO;
    @Column(name = "criado_em", nullable = false, updatable = false) @Builder.Default private LocalDateTime criadoEm = LocalDateTime.now();
}
