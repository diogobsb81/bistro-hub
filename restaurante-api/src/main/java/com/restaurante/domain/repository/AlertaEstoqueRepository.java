package com.restaurante.domain.repository;
import com.restaurante.domain.entity.AlertaEstoque;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface AlertaEstoqueRepository extends JpaRepository<AlertaEstoque, Long> {
    List<AlertaEstoque> findByResolvidoFalseOrderByCriadoEmDesc();
    Optional<AlertaEstoque> findByIngrediente_IdAndResolvidoFalse(Long ingredienteId);
}
