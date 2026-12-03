package com.example.demo.service;

import com.example.demo.model.Usuario;
import com.example.demo.repository.UsuarioRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;
import java.util.regex.Pattern;

@Service
public class UsuarioService {

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private final UsuarioRepository usuarioRepository;

    public UsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public UsuarioResponse registrar(String correo, String contrasena, String nombre, String apellido) {
        String normalizedCorreo = normalizeCorreo(correo);
        if (!EMAIL_PATTERN.matcher(normalizedCorreo).matches()
                || isBlank(contrasena)
                || isBlank(nombre)
                || isBlank(apellido)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Completa todos los campos con datos válidos.");
        }

        if (usuarioRepository.findByCorreoIgnoreCase(normalizedCorreo).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una cuenta con ese correo.");
        }

        Usuario usuario = new Usuario();
        usuario.setCorreo(normalizedCorreo);
        usuario.setContrasena(contrasena);
        usuario.setNombre(nombre.trim());
        usuario.setApellido(apellido.trim());

        try {
            return toResponse(usuarioRepository.saveAndFlush(usuario));
        } catch (DataIntegrityViolationException exception) {
            if (usuarioRepository.findByCorreoIgnoreCase(normalizedCorreo).isPresent()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una cuenta con ese correo.", exception);
            }
            throw exception;
        }
    }

    public UsuarioResponse iniciarSesion(String correo, String contrasena) {
        if (isBlank(correo) || isBlank(contrasena)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ingresa tu correo y contraseña.");
        }

        Usuario usuario = usuarioRepository.findByCorreoIgnoreCase(normalizeCorreo(correo))
                .filter(cuenta -> cuenta.getContrasena().equals(contrasena))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos."));
        return toResponse(usuario);
    }

    private static String normalizeCorreo(String correo) {
        return correo == null ? "" : correo.trim().toLowerCase(Locale.ROOT);
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private static UsuarioResponse toResponse(Usuario usuario) {
        return new UsuarioResponse(usuario.getId(), usuario.getCorreo(), usuario.getNombre(), usuario.getApellido());
    }

    public record UsuarioResponse(Long id, String correo, String nombre, String apellido) {}
}
