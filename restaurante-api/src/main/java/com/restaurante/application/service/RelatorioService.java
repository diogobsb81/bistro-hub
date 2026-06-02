package com.restaurante.application.service;
import com.restaurante.application.dto.relatorio.RelatorioResponse;
import com.restaurante.domain.entity.Comanda;
import com.restaurante.domain.entity.ItemComanda;
import com.restaurante.domain.enums.StatusComanda;
import com.restaurante.domain.enums.StatusItem;
import com.restaurante.domain.repository.ComandaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service @RequiredArgsConstructor
public class RelatorioService {
    private final ComandaRepository comandaRepository;

    @Transactional(readOnly = true)
    public RelatorioResponse gerar(LocalDate inicio, LocalDate fim) {
        LocalDateTime de = inicio.atStartOfDay();
        LocalDateTime ate = fim.plusDays(1).atStartOfDay();

        List<Comanda> comandas = comandaRepository.findAll().stream()
            .filter(c -> c.getStatus() == StatusComanda.FECHADA)
            .filter(c -> !c.getAberturaEm().isBefore(de) && c.getAberturaEm().isBefore(ate))
            .toList();

        BigDecimal faturamento = comandas.stream().map(Comanda::getTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        long totalComandas = comandas.size();

        List<ItemComanda> itensVendidos = comandas.stream()
            .flatMap(c -> c.getItens().stream())
            .filter(i -> i.getStatus() != StatusItem.CANCELADO)
            .toList();

        long totalItens = itensVendidos.stream().mapToLong(ItemComanda::getQuantidade).sum();

        BigDecimal ticketMedio = totalComandas > 0
            ? faturamento.divide(BigDecimal.valueOf(totalComandas), 2, RoundingMode.HALF_UP)
            : BigDecimal.ZERO;

        // ranking de produtos
        Map<String, long[]> rankMap = new LinkedHashMap<>();
        for (ItemComanda i : itensVendidos) {
            rankMap.computeIfAbsent(i.getProduto().getNome(), k -> new long[]{0, 0});
            rankMap.get(i.getProduto().getNome())[0] += i.getQuantidade();
            rankMap.get(i.getProduto().getNome())[1] += i.getPrecoUnitario()
                .multiply(BigDecimal.valueOf(i.getQuantidade())).longValue();
        }
        List<RelatorioResponse.ProdutoRankingItem> ranking = rankMap.entrySet().stream()
            .sorted((a, b) -> Long.compare(b.getValue()[0], a.getValue()[0]))
            .limit(10)
            .map(e -> { var p = new RelatorioResponse.ProdutoRankingItem();
                p.setNome(e.getKey()); p.setQuantidade(e.getValue()[0]);
                p.setTotal(BigDecimal.valueOf(e.getValue()[1])); return p; })
            .toList();

        // faturamento por dia
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd/MM");
        Map<String, BigDecimal[]> porDia = new TreeMap<>();
        for (Comanda c : comandas) {
            String dia = c.getAberturaEm().format(fmt);
            porDia.computeIfAbsent(dia, k -> new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO});
            porDia.get(dia)[0] = porDia.get(dia)[0].add(c.getTotal());
            porDia.get(dia)[1] = porDia.get(dia)[1].add(BigDecimal.ONE);
        }
        List<RelatorioResponse.FaturamentoDiario> porDiaList = porDia.entrySet().stream()
            .map(e -> { var d = new RelatorioResponse.FaturamentoDiario();
                d.setData(e.getKey()); d.setTotal(e.getValue()[0]);
                d.setComandas(e.getValue()[1].longValue()); return d; })
            .toList();

        var r = new RelatorioResponse();
        r.setFaturamentoTotal(faturamento); r.setTotalComandas(totalComandas);
        r.setTotalItensVendidos(totalItens); r.setTicketMedio(ticketMedio);
        r.setProdutosMaisVendidos(ranking); r.setFaturamentoPorDia(porDiaList);
        return r;
    }
}
