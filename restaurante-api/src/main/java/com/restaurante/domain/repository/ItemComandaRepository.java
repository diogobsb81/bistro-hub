package com.restaurante.domain.repository;
import com.restaurante.domain.entity.ItemComanda;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
public interface ItemComandaRepository extends JpaRepository<ItemComanda, Long> {
    List<ItemComanda> findByComanda_IdOrderByCriadoEmAsc(Long comandaId);
    @Query("SELECT i FROM ItemComanda i JOIN FETCH i.produto JOIN FETCH i.comanda c JOIN FETCH c.mesa WHERE i.status IN ('PENDENTE','EM_PREPARO') ORDER BY i.criadoEm ASC")
    List<ItemComanda> findParaCozinha();
}
