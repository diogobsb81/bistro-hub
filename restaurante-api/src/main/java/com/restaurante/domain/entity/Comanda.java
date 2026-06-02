package com.restaurante.domain.entity;
import com.restaurante.domain.enums.StatusComanda;
import com.restaurante.domain.enums.StatusItem;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity @Table(name = "comandas")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Comanda {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "mesa_id", nullable = false) private Mesa mesa;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "garcom_id", nullable = false) private Usuario garcom;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) @Builder.Default private StatusComanda status = StatusComanda.ABERTA;
    @Column(name = "nome_cliente", length = 150) private String nomeCliente;
    @Column(length = 500) private String observacao;
    @Column(nullable = false, precision = 10, scale = 2) @Builder.Default private BigDecimal total = BigDecimal.ZERO;
    @OneToMany(mappedBy = "comanda", cascade = CascadeType.ALL, orphanRemoval = true) @Builder.Default private List<ItemComanda> itens = new ArrayList<>();
    @Column(name = "abertura_em", nullable = false, updatable = false) @Builder.Default private LocalDateTime aberturaEm = LocalDateTime.now();
    @Column(name = "fechamento_em") private LocalDateTime fechamentoEm;
    @Column(name = "atualizado_em", nullable = false) @Builder.Default private LocalDateTime atualizadoEm = LocalDateTime.now();
    @PreUpdate public void preUpdate() { this.atualizadoEm = LocalDateTime.now(); }
    public void recalcularTotal() {
        this.total = itens.stream()
            .filter(i -> i.getStatus() != StatusItem.CANCELADO)
            .map(i -> i.getPrecoUnitario().multiply(BigDecimal.valueOf(i.getQuantidade())))
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
