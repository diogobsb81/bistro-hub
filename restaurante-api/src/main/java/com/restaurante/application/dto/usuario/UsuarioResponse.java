package com.restaurante.application.dto.usuario;
import com.restaurante.domain.enums.PerfilUsuario;
import lombok.Data;
import java.time.LocalDateTime;
@Data public class UsuarioResponse {
    private Long id;
    private String nome;
    private String email;
    private PerfilUsuario perfil;
    private Boolean ativo;
    private LocalDateTime criadoEm;
}
