package com.restaurante.application.dto.cozinha;
import com.restaurante.domain.enums.StatusItem;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
@Data public class AtualizarStatusItemRequest { @NotNull private StatusItem status; }
