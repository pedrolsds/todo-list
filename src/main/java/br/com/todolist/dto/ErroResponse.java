package br.com.todolist.dto;

import java.time.LocalDateTime;

public record ErroResponse(
    int status,
    String erro,
    String mensagem,
    LocalDateTime timestamp
) {
}
