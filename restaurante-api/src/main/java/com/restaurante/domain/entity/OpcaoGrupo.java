package com.restaurante.domain.entity;
import jakarta.persistence.*;
import lombok.*;
import java.util.ArrayList;
import java.util.List;

@Entity @Table(name = "opcao_grupos")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class OpcaoGrupo {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "produto_id", nullable = false) private Produto produto;
    @Column(nullable = false, length = 100) private String nome;
    @Column(nullable = false) private Boolean obrigatorio = false;
    @Column(nullable = false) private Boolean multiplo = false;
    @OneToMany(mappedBy = "grupo", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Builder.Default private List<OpcaoItem> itens = new ArrayList<>();
}
