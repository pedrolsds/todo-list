package br.com.todolist.dto;

import java.time.LocalTime;

import br.com.todolist.model.Tarefa;

public record TarefaResponse(
    int id,
    String descricao,
    boolean concluida,
    LocalTime horaInicio,
    LocalTime horaFim
) {
    public static TarefaResponse from(Tarefa tarefa){
        return new TarefaResponse(
            tarefa.getId(), 
            tarefa.getDescricao(),
            tarefa.isConcluida(), 
            tarefa.getHoraInicio(),
            tarefa.getHoraFim()
        );
    }
} 