package com.example.demo.controller;

import com.example.demo.service.UsuarioService;
import com.example.demo.service.UsuarioService.UsuarioResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UsuarioService usuarioService;

    public AuthController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping("/register")
    public ResponseEntity<UsuarioResponse> registrar(@RequestBody RegistroRequest request) {
        UsuarioResponse usuario = usuarioService.registrar(
                request.correo(),
                request.contrasena(),
                request.nombre(),
                request.apellido()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(usuario);
    }

    @PostMapping("/login")
    public UsuarioResponse iniciarSesion(@RequestBody LoginRequest request) {
        return usuarioService.iniciarSesion(request.correo(), request.contrasena());
    }

    public record RegistroRequest(String correo, String contrasena, String nombre, String apellido) {}

    public record LoginRequest(String correo, String contrasena) {}
}
