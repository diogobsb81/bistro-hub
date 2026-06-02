package com.restaurante.domain.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity @Table(name = "produtos")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Produto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "categoria_id", nullable = false) private Categoria categoria;
    @Column(nullable = false, length = 150) private String nome;
    @Column(length = 500) private String descricao;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal preco;
    @Column(name = "imagem_url", columnDefinition = "TEXT") private String imagemUrl;
    @Column(name = "tempo_preparo_min", nullable = false) private Integer tempoPreparoMin = 10;
    @Column(nullable = false) private Boolean disponivel = true;
    @Column(nullable = false) private Boolean ativo = true;
    @Column(name = "controla_estoque", nullable = false) private Boolean controlaEstoque = false;
    @Column(name = "quantidade_estoque", nullable = false) private Integer quantidadeEstoque = 0;
    @OneToMany(mappedBy = "produto", cascade = CascadeType.ALL, orphanRemoval = true) @Builder.Default private List<Receita> receitas = new ArrayList<>();
    @OneToMany(mappedBy = "produto", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER) @Builder.Default private List<OpcaoGrupo> opcaoGrupos = new ArrayList<>();
    @Column(name = "criado_em", nullable = false, updatable = false) @Builder.Default private LocalDateTime criadoEm = LocalDateTime.now();
    @Column(name = "atualizado_em", nullable = false) @Builder.Default private LocalDateTime atualizadoEm = LocalDateTime.now();
    @PreUpdate public void preUpdate() { this.atualizadoEm = LocalDateTime.now(); }
}
