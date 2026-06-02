package com.restaurante.application.service;
import com.restaurante.application.dto.pagamento.*;
import com.restaurante.domain.entity.*;
import com.restaurante.domain.enums.StatusComanda;
import com.restaurante.domain.enums.StatusMesa;
import com.restaurante.domain.repository.*;
import com.restaurante.exception.RestauranteException;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service @RequiredArgsConstructor
public class PagamentoService {
    private final PagamentoRepository pagamentoRepository;
    private final ComandaRepository comandaRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public PagamentoResponse registrar(Long comandaId, RegistrarPagamentoRequest request) {
        Comanda comanda = comandaRepository.findById(comandaId)
            .orElseThrow(() -> RestauranteException.notFound("Comanda"));
        if (comanda.getStatus() == StatusComanda.FECHADA)
            throw RestauranteException.badRequest("Comanda ja foi paga");

        BigDecimal troco = request.getMetodo().name().startsWith("CARTAO") || request.getMetodo().name().equals("PIX")
            ? BigDecimal.ZERO
            : request.getValor().subtract(comanda.getTotal()).max(BigDecimal.ZERO);

        Pagamento pagamento = Pagamento.builder()
            .comanda(comanda).metodo(request.getMetodo())
            .valor(request.getValor()).troco(troco).build();
        pagamentoRepository.save(pagamento);

        comanda.setStatus(StatusComanda.FECHADA);
        comanda.getMesa().setStatus(StatusMesa.LIVRE);
        comandaRepository.save(comanda);
        messagingTemplate.convertAndSend("/topic/mesas", "atualizar");

        return toResponse(pagamento);
    }

    @Transactional(readOnly = true)
    public List<PagamentoResponse> listarPorComanda(Long comandaId) {
        return pagamentoRepository.findByComanda_Id(comandaId).stream().map(this::toResponse).toList();
    }

    private PagamentoResponse toResponse(Pagamento p) {
        var r = new PagamentoResponse();
        r.setId(p.getId()); r.setComandaId(p.getComanda().getId());
        r.setMetodo(p.getMetodo()); r.setValor(p.getValor());
        r.setTroco(p.getTroco()); r.setCriadoEm(p.getCriadoEm());
        return r;
    }
}
