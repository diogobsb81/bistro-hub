package com.restaurante.domain.repository;
import com.restaurante.domain.entity.Pagamento;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface PagamentoRepository extends JpaRepository<Pagamento, Long> {
    List<Pagamento> findByComanda_Id(Long comandaId);
}
