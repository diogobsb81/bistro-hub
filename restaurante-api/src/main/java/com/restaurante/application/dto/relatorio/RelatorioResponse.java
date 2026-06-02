package com.restaurante.application.dto.relatorio;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;
@Data public class RelatorioResponse {
    private BigDecimal faturamentoTotal;
    private Long totalComandas;
    private Long totalItensVendidos;
    private BigDecimal ticketMedio;
    private List<ProdutoRankingItem> produtosMaisVendidos;
    private List<FaturamentoDiario> faturamentoPorDia;

    @Data public static class ProdutoRankingItem {
        private String nome;
        private Long quantidade;
        private BigDecimal total;
    }

    @Data public static class FaturamentoDiario {
        private String data;
        private BigDecimal total;
        private Long comandas;
    }
}
