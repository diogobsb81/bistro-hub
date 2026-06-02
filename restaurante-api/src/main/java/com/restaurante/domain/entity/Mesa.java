package com.restaurante.domain.entity;
import com.restaurante.domain.enums.StatusMesa;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity @Table(name = "mesas")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Mesa {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, unique = true) private Integer numero;
    @Column(nullable = false) private Integer capacidade = 4;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) private StatusMesa status = StatusMesa.LIVRE;
    @Column(nullable = false) private Boolean ativo = true;
    @Column(name = "criado_em", nullable = false, updatable = false) @Builder.Default private LocalDateTime criadoEm = LocalDateTime.now();
    @Column(name = "atualizado_em", nullable = false) @Builder.Default private LocalDateTime atualizadoEm = LocalDateTime.now();
    @PreUpdate public void preUpdate() { this.atualizadoEm = LocalDateTime.now(); }
}
