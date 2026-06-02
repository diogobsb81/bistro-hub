package com.restaurante.application.dto.cardapio;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
@Data public class SalvarProdutoRequest { @NotNull private Long categoriaId; @NotBlank @Size(max=150) private String nome; @Size(max=500) private String descricao; @NotNull @DecimalMin("0.01") private BigDecimal preco; private String imagemUrl; @Min(1) private Integer tempoPreparoMin = 10; private Boolean disponivel = true; private Boolean controlaEstoque = false; @Min(0) private Integer quantidadeEstoque = 0; }
