package com.restaurante.domain.entity;
import com.restaurante.domain.enums.StatusItem;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity @Table(name = "itens_comanda")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ItemComanda {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "comanda_id", nullable = false) private Comanda comanda;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "produto_id", nullable = false) private Produto produto;
    @Column(nullable = false) private Integer quantidade = 1;
    @Column(name = "preco_unitario", nullable = false, precision = 10, scale = 2) private BigDecimal precoUnitario;
    @Column(length = 300) private String observacao;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) @Builder.Default private StatusItem status = StatusItem.PENDENTE;
    @Column(name = "enviado_cozinha_em") private LocalDateTime enviadoCozinhaEm;
    @Column(name = "pronto_em") private LocalDateTime prontoEm;
    @Column(name = "entregue_em") private LocalDateTime entregueEm;
    @Column(name = "cancelado_em") private LocalDateTime canceladoEm;
    @Column(name = "criado_em", nullable = false, updatable = false) @Builder.Default private LocalDateTime criadoEm = LocalDateTime.now();
    @Column(name = "atualizado_em", nullable = false) @Builder.Default private LocalDateTime atualizadoEm = LocalDateTime.now();
    @PreUpdate public void preUpdate() { this.atualizadoEm = LocalDateTime.now(); }
}
