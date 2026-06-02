package com.restaurante.domain.repository;
import com.restaurante.domain.entity.Comanda;
import com.restaurante.domain.enums.StatusComanda;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
public interface ComandaRepository extends JpaRepository<Comanda, Long> {
    Optional<Comanda> findByMesa_IdAndStatus(Long mesaId, StatusComanda status);
    @Query("SELECT c FROM Comanda c JOIN FETCH c.mesa JOIN FETCH c.garcom WHERE c.status = 'ABERTA' ORDER BY c.aberturaEm DESC")
    List<Comanda> findAbertas();
    @Query("SELECT c FROM Comanda c WHERE c.mesa.id = :mesaId AND c.status IN ('ABERTA', 'FECHANDO') ORDER BY c.aberturaEm DESC LIMIT 1")
    Optional<Comanda> findComandaAbertaPorMesa(@Param("mesaId") Long mesaId);
    @Query("SELECT c FROM Comanda c JOIN FETCH c.mesa JOIN FETCH c.garcom WHERE c.status IN ('FECHADA','FECHANDO','CANCELADA') ORDER BY c.aberturaEm DESC")
    List<Comanda> findHistorico(Pageable pageable);
}
