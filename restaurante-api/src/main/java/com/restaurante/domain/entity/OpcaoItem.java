package com.restaurante.domain.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity @Table(name = "opcao_itens")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class OpcaoItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "grupo_id", nullable = false) private OpcaoGrupo grupo;
    @Column(nullable = false, length = 100) private String nome;
    @Column(name = "preco_adicional", nullable = false, precision = 10, scale = 2)
    private BigDecimal precoAdicional = BigDecimal.ZERO;
}
