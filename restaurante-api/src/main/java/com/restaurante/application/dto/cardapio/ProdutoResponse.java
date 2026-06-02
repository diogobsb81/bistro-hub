package com.restaurante.application.dto.cardapio;
import lombok.Data;
import java.math.BigDecimal;
@Data public class ProdutoResponse { private Long id; private Long categoriaId; private String categoriaNome; private String nome; private String descricao; private BigDecimal preco; private String imagemUrl; private Integer tempoPreparoMin; private Boolean disponivel; private Boolean ativo; private Boolean controlaEstoque; private Integer quantidadeEstoque; private java.util.List<OpcaoGrupoDTO> opcaoGrupos; }
