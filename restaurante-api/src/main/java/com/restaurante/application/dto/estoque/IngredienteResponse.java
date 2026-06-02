package com.restaurante.application.dto.estoque;
import com.restaurante.domain.enums.UnidadeMedida;
import lombok.Data;
import java.math.BigDecimal;
@Data public class IngredienteResponse { private Long id; private String nome; private UnidadeMedida unidade; private BigDecimal estoqueAtual; private BigDecimal estoqueMinimo; private BigDecimal estoqueAlerta; private BigDecimal precoCusto; private Boolean ativo; private Boolean estaBaixo; private Boolean estaCritico; }
