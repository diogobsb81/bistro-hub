package com.restaurante.domain.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity @Table(name = "alertas_estoque")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AlertaEstoque {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "ingrediente_id", nullable = false) private Ingrediente ingrediente;
    @Column(name = "nivel_atual", nullable = false, precision = 12, scale = 3) private BigDecimal nivelAtual;
    @Column(name = "nivel_minimo", nullable = false, precision = 12, scale = 3) private BigDecimal nivelMinimo;
    @Column(nullable = false) private Boolean resolvido = false;
    @Column(name = "criado_em", nullable = false, updatable = false) @Builder.Default private LocalDateTime criadoEm = LocalDateTime.now();
    @Column(name = "resolvido_em") private LocalDateTime resolvidoEm;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "resolvido_por") private Usuario resolvidoPor;
}
