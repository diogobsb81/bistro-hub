package com.restaurante.application.dto.usuario;
import com.restaurante.domain.enums.PerfilUsuario;
import jakarta.validation.constraints.*;
import lombok.Data;
@Data public class SalvarUsuarioRequest {
    @NotBlank @Size(min=2, max=120) private String nome;
    @NotBlank @Email private String email;
    @Size(min=6) private String senha; // null = não altera
    @NotNull private PerfilUsuario perfil;
    private Boolean ativo = true;
}
