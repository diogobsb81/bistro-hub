package com.restaurante.application.service;
import com.restaurante.application.dto.cardapio.*;
import com.restaurante.domain.entity.*;
import com.restaurante.domain.repository.*;
import com.restaurante.exception.RestauranteException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service @RequiredArgsConstructor
public class CardapioService {
    private final ProdutoRepository produtoRepository;
    private final CategoriaRepository categoriaRepository;
    private final OpcaoGrupoRepository opcaoGrupoRepository;

    @Transactional(readOnly = true)
    public List<ProdutoResponse> listarCardapio() { return produtoRepository.findCardapioDisponivel().stream().map(this::toResponse).toList(); }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listarCategorias() { return categoriaRepository.findByAtivoTrueOrderByOrdem().stream().map(this::toCategoriaResponse).toList(); }

    @Transactional(readOnly = true)
    public List<ProdutoResponse> listarProdutosAdmin() { return produtoRepository.findByAtivoTrueOrderByCategoria_OrdemAscNomeAsc().stream().map(this::toResponse).toList(); }

    @Transactional
    public ProdutoResponse salvarProduto(SalvarProdutoRequest request) {
        Categoria categoria = categoriaRepository.findById(request.getCategoriaId()).orElseThrow(() -> RestauranteException.notFound("Categoria"));
        return toResponse(produtoRepository.save(Produto.builder().categoria(categoria).nome(request.getNome()).descricao(request.getDescricao()).preco(request.getPreco()).imagemUrl(request.getImagemUrl()).tempoPreparoMin(request.getTempoPreparoMin()).disponivel(request.getDisponivel()).controlaEstoque(Boolean.TRUE.equals(request.getControlaEstoque())).quantidadeEstoque(request.getQuantidadeEstoque() != null ? request.getQuantidadeEstoque() : 0).build()));
    }

    @Transactional
    public ProdutoResponse atualizarProduto(Long id, SalvarProdutoRequest request) {
        Produto produto = produtoRepository.findById(id).orElseThrow(() -> RestauranteException.notFound("Produto"));
        Categoria categoria = categoriaRepository.findById(request.getCategoriaId()).orElseThrow(() -> RestauranteException.notFound("Categoria"));
        produto.setCategoria(categoria); produto.setNome(request.getNome()); produto.setDescricao(request.getDescricao()); produto.setPreco(request.getPreco()); produto.setImagemUrl(request.getImagemUrl()); produto.setTempoPreparoMin(request.getTempoPreparoMin()); produto.setDisponivel(request.getDisponivel()); produto.setControlaEstoque(Boolean.TRUE.equals(request.getControlaEstoque())); produto.setQuantidadeEstoque(request.getQuantidadeEstoque() != null ? request.getQuantidadeEstoque() : produto.getQuantidadeEstoque());
        return toResponse(produtoRepository.save(produto));
    }

    @Transactional
    public void deletarProduto(Long id) {
        Produto produto = produtoRepository.findById(id).orElseThrow(() -> RestauranteException.notFound("Produto"));
        produtoRepository.delete(produto);
    }

    @Transactional
    public void alternarDisponibilidade(Long id) {
        Produto produto = produtoRepository.findById(id).orElseThrow(() -> RestauranteException.notFound("Produto"));
        produto.setDisponivel(!produto.getDisponivel()); produtoRepository.save(produto);
    }

    @Transactional
    public ProdutoResponse salvarOpcaoGrupos(Long produtoId, List<SalvarOpcaoGrupoRequest> grupos) {
        Produto produto = produtoRepository.findById(produtoId).orElseThrow(() -> RestauranteException.notFound("Produto"));
        opcaoGrupoRepository.deleteByProdutoId(produtoId);
        for (SalvarOpcaoGrupoRequest gr : grupos) {
            OpcaoGrupo grupo = OpcaoGrupo.builder().produto(produto).nome(gr.getNome()).obrigatorio(Boolean.TRUE.equals(gr.getObrigatorio())).multiplo(Boolean.TRUE.equals(gr.getMultiplo())).build();
            if (gr.getItens() != null) {
                for (SalvarOpcaoGrupoRequest.ItemRequest ir : gr.getItens()) {
                    OpcaoItem item = OpcaoItem.builder().grupo(grupo).nome(ir.getNome()).precoAdicional(ir.getPrecoAdicional() != null ? ir.getPrecoAdicional() : java.math.BigDecimal.ZERO).build();
                    grupo.getItens().add(item);
                }
            }
            opcaoGrupoRepository.save(grupo);
        }
        return toResponse(produtoRepository.findById(produtoId).get());
    }

    private ProdutoResponse toResponse(Produto p) {
        var r = new ProdutoResponse(); r.setId(p.getId()); r.setCategoriaId(p.getCategoria().getId()); r.setCategoriaNome(p.getCategoria().getNome()); r.setNome(p.getNome()); r.setDescricao(p.getDescricao()); r.setPreco(p.getPreco()); r.setImagemUrl(p.getImagemUrl()); r.setTempoPreparoMin(p.getTempoPreparoMin()); r.setDisponivel(p.getDisponivel()); r.setAtivo(p.getAtivo()); r.setControlaEstoque(p.getControlaEstoque()); r.setQuantidadeEstoque(p.getQuantidadeEstoque());
        r.setOpcaoGrupos(p.getOpcaoGrupos().stream().map(g -> { var gd = new OpcaoGrupoDTO(); gd.setId(g.getId()); gd.setNome(g.getNome()); gd.setObrigatorio(g.getObrigatorio()); gd.setMultiplo(g.getMultiplo()); gd.setItens(g.getItens().stream().map(i -> { var id2 = new OpcaoItemDTO(); id2.setId(i.getId()); id2.setNome(i.getNome()); id2.setPrecoAdicional(i.getPrecoAdicional()); return id2; }).toList()); return gd; }).toList());
        return r;
    }

    private CategoriaResponse toCategoriaResponse(Categoria c) {
        var r = new CategoriaResponse(); r.setId(c.getId()); r.setNome(c.getNome()); r.setDescricao(c.getDescricao()); r.setOrdem(c.getOrdem()); r.setAtivo(c.getAtivo()); return r;
    }
}
