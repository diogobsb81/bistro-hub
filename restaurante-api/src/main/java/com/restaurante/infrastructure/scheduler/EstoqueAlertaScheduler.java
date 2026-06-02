package com.restaurante.infrastructure.scheduler;
import com.restaurante.application.service.EstoqueService;
import com.restaurante.domain.repository.IngredienteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j @Component @RequiredArgsConstructor
public class EstoqueAlertaScheduler {
    private final IngredienteRepository ingredienteRepository;
    private final EstoqueService estoqueService;

    @Scheduled(fixedRate = 3600000)
    public void verificarEstoque() {
        log.info("Verificando estoque...");
        ingredienteRepository.findEstoqueBaixo().forEach(ing -> estoqueService.verificarAlerta(ing));
    }
}
