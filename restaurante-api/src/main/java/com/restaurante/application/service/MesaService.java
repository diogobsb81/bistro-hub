package com.restaurante.application.service;
import com.restaurante.application.dto.comanda.ComandaResponse;
import com.restaurante.application.dto.comanda.ItemComandaResponse;
import com.restaurante.application.dto.mesa.*;
import com.restaurante.domain.entity.Mesa;
import com.restaurante.domain.enums.StatusMesa;
import com.restaurante.domain.repository.ComandaRepository;
import com.restaurante.domain.repository.MesaRepository;
import com.restaurante.exception.RestauranteException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service @RequiredArgsConstructor
public class MesaService {
    private final MesaRepository mesaRepository;
    private final ComandaRepository comandaRepository;

    @Transactional(readOnly = true)
    public List<MesaResponse> listarTodas() { return mesaRepository.findByAtivoTrueOrderByNumero().stream().map(this::toResponse).toList(); }

    @Transactional(readOnly = true)
    public MesaResponse buscarPorId(Long id) { return toResponse(getMesa(id)); }

    @Transactional
    public MesaResponse atualizarStatus(Long id, AtualizarStatusMesaRequest request) {
        Mesa mesa = getMesa(id); mesa.setStatus(request.getStatus()); return toResponse(mesaRepository.save(mesa));
    }

    @Transactional
    public MesaResponse editar(Long id, EditarMesaRequest request) {
        Mesa mesa = getMesa(id);
        if (!request.getAtivo() && mesa.getStatus() != StatusMesa.LIVRE)
            throw RestauranteException.badRequest("Só é possível desativar mesas livres");
        mesa.setCapacidade(request.getCapacidade());
        mesa.setAtivo(request.getAtivo());
        if (!request.getAtivo()) mesa.setStatus(StatusMesa.LIVRE);
        return toResponse(mesaRepository.save(mesa));
    }

    public Mesa getMesa(Long id) { return mesaRepository.findById(id).orElseThrow(() -> RestauranteException.notFound("Mesa")); }

    private MesaResponse toResponse(Mesa m) {
        var r = new MesaResponse();
        r.setId(m.getId()); r.setNumero(m.getNumero()); r.setCapacidade(m.getCapacidade());
        r.setStatus(m.getStatus()); r.setAtivo(m.getAtivo());
        if (m.getStatus() == StatusMesa.OCUPADA || m.getStatus() == StatusMesa.FECHANDO) {
            comandaRepository.findComandaAbertaPorMesa(m.getId()).ifPresent(c -> {
                var cr = new ComandaResponse();
                cr.setId(c.getId()); cr.setMesaId(m.getId()); cr.setMesaNumero(m.getNumero());
                cr.setNomeCliente(c.getNomeCliente()); cr.setStatus(c.getStatus());
                cr.setGarcomNome(c.getGarcom().getNome()); cr.setTotal(c.getTotal());
                cr.setAberturaEm(c.getAberturaEm());
                cr.setItens(c.getItens().stream().map(i -> {
                    var ir = new ItemComandaResponse();
                    ir.setId(i.getId()); ir.setProdutoId(i.getProduto().getId());
                    ir.setProdutoNome(i.getProduto().getNome()); ir.setQuantidade(i.getQuantidade());
                    ir.setPrecoUnitario(i.getPrecoUnitario());
                    ir.setSubtotal(i.getPrecoUnitario().multiply(BigDecimal.valueOf(i.getQuantidade())));
                    ir.setStatus(i.getStatus()); ir.setObservacao(i.getObservacao());
                    ir.setCriadoEm(i.getCriadoEm());
                    return ir;
                }).toList());
                r.setComandaAtiva(cr);
            });
        }
        return r;
    }
}
