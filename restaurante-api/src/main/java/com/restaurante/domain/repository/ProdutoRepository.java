package com.restaurante.domain.repository;
import com.restaurante.domain.entity.Produto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
public interface ProdutoRepository extends JpaRepository<Produto, Long> {
    List<Produto> findByAtivoTrueOrderByCategoria_OrdemAscNomeAsc();
    @Query("SELECT p FROM Produto p JOIN FETCH p.categoria WHERE p.disponivel = true AND p.ativo = true ORDER BY p.categoria.ordem, p.nome")
    List<Produto> findCardapioDisponivel();
}
