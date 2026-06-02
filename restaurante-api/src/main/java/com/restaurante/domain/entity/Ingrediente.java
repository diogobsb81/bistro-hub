package com.restaurante.domain.entity;
import com.restaurante.domain.enums.UnidadeMedida;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity @Table(name = "ingredientes")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Ingrediente {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, length = 150) private String nome;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) private UnidadeMedida unidade;
    @Column(name = "estoque_atual", nullable = false, precision = 12, scale = 3) @Builder.Default private BigDecimal estoqueAtual = BigDecimal.ZERO;
    @Column(name = "estoque_minimo", nullable = false, precision = 12, scale = 3) @Builder.Default private BigDecimal estoqueMinimo = BigDecimal.ZERO;
    @Column(name = "estoque_alerta", nullable = false, precision = 12, scale = 3) @Builder.Default private BigDecimal estoqueAlerta = BigDecimal.ZERO;
    @Column(name = "preco_custo", precision = 10, scale = 2) private BigDecimal precoCusto;
    @Column(nullable = false) private Boolean ativo = true;
    @Column(name = "criado_em", nullable = false, updatable = false) @Builder.Default private LocalDateTime criadoEm = LocalDateTime.now();
    @Column(name = "atualizado_em", nullable = false) @Builder.Default private LocalDateTime atualizadoEm = LocalDateTime.now();
    @PreUpdate public void preUpdate() { this.atualizadoEm = LocalDateTime.now(); }
    public boolean estaBaixo() { return estoqueAtual.compareTo(estoqueAlerta) <= 0; }
    public boolean estaCritico() { return estoqueAtual.compareTo(estoqueMinimo) <= 0; }
}
