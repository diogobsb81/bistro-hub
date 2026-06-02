package com.restaurante.application.service;
import com.restaurante.application.dto.comanda.*;
import com.restaurante.application.dto.cozinha.ItemCozinhaResponse;
import com.restaurante.domain.entity.*;
import com.restaurante.domain.enums.*;
import com.restaurante.domain.repository.*;
import com.restaurante.exception.RestauranteException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service @RequiredArgsConstructor
public class ComandaService {
    private final ComandaRepository comandaRepository;
    private final ItemComandaRepository itemComandaRepository;
    private final MesaService mesaService;
    private final ProdutoRepository produtoRepository;
    private final UsuarioRepository usuarioRepository;
    private final EstoqueService estoqueService;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public ComandaResponse abrirComanda(AbrirComandaRequest request, String emailGarcom) {
        Mesa mesa = mesaService.getMesa(request.getMesaId());
        // If mesa is already occupied, return the existing open comanda
        if (mesa.getStatus() == StatusMesa.OCUPADA) {
            return comandaRepository.findComandaAbertaPorMesa(mesa.getId())
                .map(this::toResponse)
                .orElseThrow(() -> RestauranteException.conflict("Mesa ja esta ocupada"));
        }
        Usuario garcom = usuarioRepository.findByEmail(emailGarcom).orElseThrow(() -> RestauranteException.notFound("Usuario"));
        Comanda comanda = Comanda.builder().mesa(mesa).garcom(garcom).nomeCliente(request.getNomeCliente()).observacao(request.getObservacao()).build();
        comandaRepository.save(comanda);
        mesa.setStatus(StatusMesa.OCUPADA);
        messagingTemplate.convertAndSend("/topic/mesas", "atualizar");
        return toResponse(comanda);
    }

    @Transactional
    public ComandaResponse adicionarItem(Long comandaId, AdicionarItemRequest request) {
        Comanda comanda = getComanda(comandaId);
        if (comanda.getStatus() != StatusComanda.ABERTA) throw RestauranteException.badRequest("Comanda nao esta aberta");
        Produto produto = produtoRepository.findById(request.getProdutoId()).orElseThrow(() -> RestauranteException.notFound("Produto"));
        if (!produto.getDisponivel()) throw RestauranteException.badRequest("Produto indisponivel: " + produto.getNome());
        // deduz estoque se produto controla estoque
        if (Boolean.TRUE.equals(produto.getControlaEstoque())) {
            int novaQtd = produto.getQuantidadeEstoque() - request.getQuantidade();
            if (novaQtd < 0) throw RestauranteException.badRequest("Estoque insuficiente para: " + produto.getNome());
            produto.setQuantidadeEstoque(novaQtd);
            if (novaQtd == 0) produto.setDisponivel(false);
            produtoRepository.save(produto);
        }
        ItemComanda item = ItemComanda.builder().comanda(comanda).produto(produto).quantidade(request.getQuantidade()).precoUnitario(produto.getPreco()).observacao(request.getObservacao()).status(StatusItem.PENDENTE).build();
        itemComandaRepository.save(item);
        comanda.getItens().add(item);
        comanda.recalcularTotal();
        comandaRepository.save(comanda);
        // publica imediatamente na cozinha como PENDENTE
        messagingTemplate.convertAndSend("/topic/cozinha", toItemCozinha(item));
        return toResponse(comanda);
    }

    @Transactional
    public ComandaResponse enviarParaCozinha(Long comandaId) {
        Comanda comanda = getComanda(comandaId);
        List<ItemComanda> pendentes = comanda.getItens().stream().filter(i -> i.getStatus() == StatusItem.PENDENTE).toList();
        if (pendentes.isEmpty()) throw RestauranteException.badRequest("Nenhum item pendente para enviar");
        pendentes.forEach(i -> { i.setStatus(StatusItem.EM_PREPARO); i.setEnviadoCozinhaEm(LocalDateTime.now()); itemComandaRepository.save(i); messagingTemplate.convertAndSend("/topic/cozinha", toItemCozinha(i)); });
        return toResponse(comandaRepository.save(comanda));
    }

    @Transactional
    public void cancelarItem(Long comandaId, Long itemId) {
        Comanda comanda = getComanda(comandaId);
        ItemComanda item = comanda.getItens().stream().filter(i -> i.getId().equals(itemId)).findFirst().orElseThrow(() -> RestauranteException.notFound("Item"));
        if (item.getStatus() == StatusItem.ENTREGUE) throw RestauranteException.badRequest("Item ja entregue nao pode ser cancelado");
        item.setStatus(StatusItem.CANCELADO); item.setCanceladoEm(LocalDateTime.now()); itemComandaRepository.save(item);
        comanda.recalcularTotal(); comandaRepository.save(comanda);
        // remove da cozinha via WebSocket
        messagingTemplate.convertAndSend("/topic/cozinha", toItemCozinha(item));
    }

    @Transactional
    public ComandaResponse cancelarItemComRetorno(Long comandaId, Long itemId) {
        cancelarItem(comandaId, itemId);
        return toResponse(getComanda(comandaId));
    }

    @Transactional
    public ComandaResponse fecharComanda(Long comandaId) {
        Comanda comanda = getComanda(comandaId);
        comanda.recalcularTotal();
        comanda.setStatus(StatusComanda.FECHANDO);
        // mesa permanece OCUPADA até o pagamento ser registrado
        return toResponse(comandaRepository.save(comanda));
    }

    @Transactional(readOnly = true)
    public List<ComandaResponse> historico(int page) {
        var pageable = PageRequest.of(page, 20, Sort.by("aberturaEm").descending());
        return comandaRepository.findHistorico(pageable).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ComandaResponse> listarAbertas() { return comandaRepository.findAbertas().stream().map(this::toResponse).toList(); }

    @Transactional(readOnly = true)
    public ComandaResponse buscarPorId(Long id) { return toResponse(getComanda(id)); }

    @Transactional(readOnly = true)
    public ComandaResponse buscarPorMesa(Long mesaId) {
        return comandaRepository.findComandaAbertaPorMesa(mesaId)
            .map(this::toResponse)
            .orElseThrow(() -> RestauranteException.notFound("Comanda para esta mesa"));
    }

    public Comanda getComanda(Long id) { return comandaRepository.findById(id).orElseThrow(() -> RestauranteException.notFound("Comanda")); }

    private ItemCozinhaResponse toItemCozinha(ItemComanda i) {
        var r = new ItemCozinhaResponse(); r.setId(i.getId()); r.setComandaId(i.getComanda().getId()); r.setMesaNumero(i.getComanda().getMesa().getNumero()); r.setProdutoNome(i.getProduto().getNome()); r.setQuantidade(i.getQuantidade()); r.setObservacao(i.getObservacao()); r.setStatus(i.getStatus()); r.setEnviadoCozinhaEm(i.getEnviadoCozinhaEm()); r.setCriadoEm(i.getCriadoEm()); return r;
    }

    public ComandaResponse toResponse(Comanda c) {
        var r = new ComandaResponse(); r.setId(c.getId()); r.setMesaId(c.getMesa().getId()); r.setMesaNumero(c.getMesa().getNumero()); r.setGarcomId(c.getGarcom().getId()); r.setGarcomNome(c.getGarcom().getNome()); r.setNomeCliente(c.getNomeCliente()); r.setStatus(c.getStatus()); r.setObservacao(c.getObservacao()); r.setTotal(c.getTotal()); r.setAberturaEm(c.getAberturaEm()); r.setFechamentoEm(c.getFechamentoEm());
        r.setItens(c.getItens().stream().map(i -> { var ir = new ItemComandaResponse(); ir.setId(i.getId()); ir.setProdutoId(i.getProduto().getId()); ir.setProdutoNome(i.getProduto().getNome()); ir.setQuantidade(i.getQuantidade()); ir.setPrecoUnitario(i.getPrecoUnitario()); ir.setSubtotal(i.getPrecoUnitario().multiply(BigDecimal.valueOf(i.getQuantidade()))); ir.setObservacao(i.getObservacao()); ir.setStatus(i.getStatus()); ir.setEnviadoCozinhaEm(i.getEnviadoCozinhaEm()); ir.setProntoEm(i.getProntoEm()); ir.setEntregueEm(i.getEntregueEm()); ir.setCriadoEm(i.getCriadoEm()); return ir; }).toList());
        return r;
    }
}
