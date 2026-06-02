package com.restaurante.application.dto.mesa;
import com.restaurante.domain.enums.StatusMesa;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
@Data public class AtualizarStatusMesaRequest { @NotNull private StatusMesa status; }
