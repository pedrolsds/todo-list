package br.com.todolist.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import br.com.todolist.model.Prioridade;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TarefaRequest(
    @NotBlank(message = "A descrição é obrigatória.")
    @Size(max = 160, message = "A descrição deve ter no máximo 160 caracteres.")
    String descricao,
    LocalDate dataVencimento,
    LocalTime horaInicio,
    LocalTime horaFim,
    Prioridade prioridade,
    Integer categoriaId
) {
}