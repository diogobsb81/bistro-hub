package com.restaurante.domain.repository;
import com.restaurante.domain.entity.Mesa;
import com.restaurante.domain.enums.StatusMesa;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface MesaRepository extends JpaRepository<Mesa, Long> {
    List<Mesa> findByAtivoTrueOrderByNumero();
    List<Mesa> findByStatusAndAtivoTrue(StatusMesa status);
}
