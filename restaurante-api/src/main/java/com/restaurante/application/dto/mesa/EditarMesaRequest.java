package com.restaurante.application.dto.mesa;
import jakarta.validation.constraints.*;
import lombok.Data;
@Data public class EditarMesaRequest {
    @NotNull @Min(1) @Max(50) private Integer capacidade;
    @NotNull private Boolean ativo;
}
