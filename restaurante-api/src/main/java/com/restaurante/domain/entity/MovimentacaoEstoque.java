package com.restaurante.domain.entity;
import com.restaurante.domain.enums.TipoMovimentacao;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity @Table(name = "movimentacoes_estoque")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MovimentacaoEstoque {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "ingrediente_id", nullable = false) private Ingrediente ingrediente;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) private TipoMovimentacao tipo;
    @Column(nullable = false, precision = 12, scale = 3) private BigDecimal quantidade;
    @Column(length = 300) private String motivo;
    @Column(name = "referencia_id") private Long referenciaId;
    @Column(name = "referencia_tipo", length = 50) private String referenciaTipo;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "criado_por") private Usuario criadoPor;
    @Column(name = "criado_em", nullable = false, updatable = false) @Builder.Default private LocalDateTime criadoEm = LocalDateTime.now();
}
