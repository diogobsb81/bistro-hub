package com.restaurante.application.service;
import com.restaurante.application.dto.estoque.*;
import com.restaurante.domain.entity.*;
import com.restaurante.domain.enums.TipoMovimentacao;
import com.restaurante.domain.repository.*;
import com.restaurante.exception.RestauranteException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Slf4j @Service @RequiredArgsConstructor
public class EstoqueService {
    private final IngredienteRepository ingredienteRepository;
    private final ReceitaRepository receitaRepository;
    private final MovimentacaoEstoqueRepository movimentacaoRepository;
    private final AlertaEstoqueRepository alertaRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional(readOnly = true)
    public List<IngredienteResponse> listarIngredientes() { return ingredienteRepository.findByAtivoTrueOrderByNome().stream().map(this::toResponse).toList(); }

    @Transactional
    public IngredienteResponse entradaEstoque(Long ingredienteId, EntradaEstoqueRequest request) {
        Ingrediente ing = getIngrediente(ingredienteId);
        ing.setEstoqueAtual(ing.getEstoqueAtual().add(request.getQuantidade()));
        ingredienteRepository.save(ing);
        movimentacaoRepository.save(MovimentacaoEstoque.builder().ingrediente(ing).tipo(TipoMovimentacao.ENTRADA).quantidade(request.getQuantidade()).motivo(request.getMotivo()).build());
        alertaRepository.findByIngrediente_IdAndResolvidoFalse(ingredienteId).ifPresent(a -> {
            if (!ing.estaBaixo()) { a.setResolvido(true); a.setResolvidoEm(java.time.LocalDateTime.now()); alertaRepository.save(a); }
        });
        return toResponse(ing);
    }

    @Transactional
    public void deduzirEstoqueItem(ItemComanda item) {
        List<Receita> receitas = receitaRepository.findByProdutoIdWithIngrediente(item.getProduto().getId());
        for (Receita receita : receitas) {
            Ingrediente ing = receita.getIngrediente();
            BigDecimal qtdDeduzir = receita.getQuantidadeNecessaria().multiply(BigDecimal.valueOf(item.getQuantidade()));
            ing.setEstoqueAtual(ing.getEstoqueAtual().subtract(qtdDeduzir));
            if (ing.getEstoqueAtual().compareTo(BigDecimal.ZERO) < 0) ing.setEstoqueAtual(BigDecimal.ZERO);
            ingredienteRepository.save(ing);
            movimentacaoRepository.save(MovimentacaoEstoque.builder().ingrediente(ing).tipo(TipoMovimentacao.SAIDA).quantidade(qtdDeduzir).motivo("Venda - " + item.getProduto().getNome()).referenciaId(item.getId()).referenciaTipo("ITEM_COMANDA").build());
            verificarAlerta(ing);
        }
    }

    @Transactional
    public void verificarAlerta(Ingrediente ing) {
        if (ing.estaBaixo()) {
            boolean jaExiste = alertaRepository.findByIngrediente_IdAndResolvidoFalse(ing.getId()).isPresent();
            if (!jaExiste) {
                AlertaEstoque alerta = AlertaEstoque.builder().ingrediente(ing).nivelAtual(ing.getEstoqueAtual()).nivelMinimo(ing.getEstoqueMinimo()).build();
                alertaRepository.save(alerta);
                log.warn("Alerta de estoque: {} - atual: {} {}", ing.getNome(), ing.getEstoqueAtual(), ing.getUnidade());
                messagingTemplate.convertAndSend("/topic/alertas", toAlertaResponse(alerta));
            }
        }
    }

    @Transactional(readOnly = true)
    public List<AlertaEstoqueResponse> listarAlertasAbertos() { return alertaRepository.findByResolvidoFalseOrderByCriadoEmDesc().stream().map(this::toAlertaResponse).toList(); }

    @Transactional
    public void resolverAlerta(Long alertaId) {
        AlertaEstoque alerta = alertaRepository.findById(alertaId).orElseThrow(() -> RestauranteException.notFound("Alerta"));
        alerta.setResolvido(true); alerta.setResolvidoEm(java.time.LocalDateTime.now()); alertaRepository.save(alerta);
    }

    @Transactional(readOnly = true)
    public List<ReceitaItemRequest> listarReceita(Long produtoId) {
        return receitaRepository.findByProdutoIdWithIngrediente(produtoId).stream().map(r -> { var dto = new ReceitaItemRequest(); dto.setIngredienteId(r.getIngrediente().getId()); dto.setQuantidadeNecessaria(r.getQuantidadeNecessaria()); return dto; }).toList();
    }

    private Ingrediente getIngrediente(Long id) { return ingredienteRepository.findById(id).orElseThrow(() -> RestauranteException.notFound("Ingrediente")); }

    private IngredienteResponse toResponse(Ingrediente i) {
        var r = new IngredienteResponse(); r.setId(i.getId()); r.setNome(i.getNome()); r.setUnidade(i.getUnidade()); r.setEstoqueAtual(i.getEstoqueAtual()); r.setEstoqueMinimo(i.getEstoqueMinimo()); r.setEstoqueAlerta(i.getEstoqueAlerta()); r.setPrecoCusto(i.getPrecoCusto()); r.setAtivo(i.getAtivo()); r.setEstaBaixo(i.estaBaixo()); r.setEstaCritico(i.estaCritico()); return r;
    }

    private AlertaEstoqueResponse toAlertaResponse(AlertaEstoque a) {
        var r = new AlertaEstoqueResponse(); r.setId(a.getId()); r.setIngredienteId(a.getIngrediente().getId()); r.setIngredienteNome(a.getIngrediente().getNome()); r.setUnidade(a.getIngrediente().getUnidade().name()); r.setNivelAtual(a.getNivelAtual()); r.setNivelMinimo(a.getNivelMinimo()); r.setResolvido(a.getResolvido()); r.setCriadoEm(a.getCriadoEm()); r.setResolvidoEm(a.getResolvidoEm()); return r;
    }
}
