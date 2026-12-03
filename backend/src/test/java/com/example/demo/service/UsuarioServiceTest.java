package com.example.demo.service;

import com.example.demo.model.Usuario;
import com.example.demo.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @InjectMocks
    private UsuarioService usuarioService;

    @Test
    void registraCorreoNormalizadoYDevuelveSoloElPerfilPublico() {
        when(usuarioRepository.findByCorreoIgnoreCase("ana@example.com")).thenReturn(Optional.empty());
        when(usuarioRepository.saveAndFlush(any(Usuario.class))).thenAnswer(invocation -> {
            Usuario usuario = invocation.getArgument(0);
            usuario.setId(7L);
            return usuario;
        });

        UsuarioService.UsuarioResponse respuesta = usuarioService.registrar(
                " Ana@Example.com ",
                "password",
                " Ana ",
                " Lopez "
        );

        assertEquals(new UsuarioService.UsuarioResponse(7L, "ana@example.com", "Ana", "Lopez"), respuesta);
        verify(usuarioRepository).saveAndFlush(any(Usuario.class));
    }

    @Test
    void rechazaCredencialesIncorrectas() {
        Usuario usuario = new Usuario();
        usuario.setCorreo("ana@example.com");
        usuario.setContrasena("password");
        when(usuarioRepository.findByCorreoIgnoreCase("ana@example.com")).thenReturn(Optional.of(usuario));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> usuarioService.iniciarSesion("ana@example.com", "incorrecta")
        );

        assertEquals(401, exception.getStatusCode().value());
    }

    @Test
    void rechazaCamposDeRegistroInvalidos() {
        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> usuarioService.registrar("correo-invalido", "password", "Ana", "Lopez")
        );

        assertEquals(400, exception.getStatusCode().value());
    }
}
