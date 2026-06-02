package com.restaurante.domain.repository;
import com.restaurante.domain.entity.Ingrediente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
public interface IngredienteRepository extends JpaRepository<Ingrediente, Long> {
    List<Ingrediente> findByAtivoTrueOrderByNome();
    @Query("SELECT i FROM Ingrediente i WHERE i.ativo = true AND i.estoqueAtual <= i.estoqueAlerta")
    List<Ingrediente> findEstoqueBaixo();
    @Query("SELECT i FROM Ingrediente i WHERE i.ativo = true AND i.estoqueAtual <= i.estoqueMinimo")
    List<Ingrediente> findEstoqueCritico();
}
