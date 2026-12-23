package br.com.todolist.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import br.com.todolist.model.Prioridade;
import br.com.todolist.model.Tarefa;

public record TarefaResponse(
    int id,
    String descricao,
    boolean concluida,
    LocalDate dataVencimento,
    LocalTime horaInicio,
    LocalTime horaFim,
    Prioridade prioridade,
    CategoriaResponse categoria
) {
    public static TarefaResponse from(Tarefa tarefa) {
        CategoriaResponse categoriaResponse = tarefa.getCategoria() != null
                ? CategoriaResponse.from(tarefa.getCategoria())
                : null;

        return new TarefaResponse(
                tarefa.getId(),
                tarefa.getDescricao(),
                tarefa.isConcluida(),
                tarefa.getDataVencimento(),
                tarefa.getHoraInicio(),
                tarefa.getHoraFim(),
                tarefa.getPrioridade(),
                categoriaResponse
        );
    }
}