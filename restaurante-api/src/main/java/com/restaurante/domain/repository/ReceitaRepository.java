package com.restaurante.domain.repository;
import com.restaurante.domain.entity.Receita;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
public interface ReceitaRepository extends JpaRepository<Receita, Long> {
    List<Receita> findByProduto_Id(Long produtoId);
    void deleteByProduto_Id(Long produtoId);
    @Query("SELECT r FROM Receita r JOIN FETCH r.ingrediente WHERE r.produto.id = :produtoId")
    List<Receita> findByProdutoIdWithIngrediente(Long produtoId);
}
