package com.restaurante.domain.repository;
import com.restaurante.domain.entity.OpcaoGrupo;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OpcaoGrupoRepository extends JpaRepository<OpcaoGrupo, Long> {
    List<OpcaoGrupo> findByProdutoId(Long produtoId);
    void deleteByProdutoId(Long produtoId);
}
