package com.restaurante.application.service;
import com.restaurante.application.dto.cozinha.*;
import com.restaurante.domain.entity.ItemComanda;
import com.restaurante.domain.enums.StatusItem;
import com.restaurante.domain.repository.ItemComandaRepository;
import com.restaurante.exception.RestauranteException;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service @RequiredArgsConstructor
public class CozinhaService {
    private final ItemComandaRepository itemComandaRepository;
    private final EstoqueService estoqueService;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional(readOnly = true)
    public List<ItemCozinhaResponse> listarPedidosCozinha() { return itemComandaRepository.findParaCozinha().stream().map(this::toResponse).toList(); }

    @Transactional
    public ItemCozinhaResponse atualizarStatus(Long itemId, AtualizarStatusItemRequest request) {
        ItemComanda item = itemComandaRepository.findById(itemId).orElseThrow(() -> RestauranteException.notFound("Item"));
        StatusItem novoStatus = request.getStatus();
        item.setStatus(novoStatus);
        switch (novoStatus) {
            case PRONTO -> { item.setProntoEm(LocalDateTime.now()); messagingTemplate.convertAndSend("/topic/mesa/" + item.getComanda().getMesa().getId(), "item_pronto:" + item.getId()); }
            case ENTREGUE -> { item.setEntregueEm(LocalDateTime.now()); estoqueService.deduzirEstoqueItem(item); }
            case CANCELADO -> item.setCanceladoEm(LocalDateTime.now());
            default -> {}
        }
        item = itemComandaRepository.save(item);
        var response = toResponse(item);
        messagingTemplate.convertAndSend("/topic/cozinha", response);
        // notifica garçons que a comanda da mesa foi atualizada
        messagingTemplate.convertAndSend("/topic/mesas", "atualizar");
        return response;
    }

    private ItemCozinhaResponse toResponse(ItemComanda i) {
        var r = new ItemCozinhaResponse(); r.setId(i.getId()); r.setComandaId(i.getComanda().getId()); r.setMesaNumero(i.getComanda().getMesa().getNumero()); r.setProdutoNome(i.getProduto().getNome()); r.setQuantidade(i.getQuantidade()); r.setObservacao(i.getObservacao()); r.setStatus(i.getStatus()); r.setEnviadoCozinhaEm(i.getEnviadoCozinhaEm()); r.setCriadoEm(i.getCriadoEm()); return r;
    }
}
