package com.restaurante.domain.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity @Table(name = "receitas")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Receita {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "produto_id", nullable = false) private Produto produto;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "ingrediente_id", nullable = false) private Ingrediente ingrediente;
    @Column(name = "quantidade_necessaria", nullable = false, precision = 12, scale = 3) private BigDecimal quantidadeNecessaria;
}
