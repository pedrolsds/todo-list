package br.com.todolist.repository;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Repository;

import br.com.todolist.model.Tarefa;

@Repository

public class TarefaRepository {
    private List<Tarefa> tarefas = new ArrayList<>();

    public void salvarTarefa(Tarefa tarefa){
        tarefas.add(tarefa);
    }

    public List<Tarefa> listarTodas(){
        return tarefas;
    }

    public Tarefa buscarPorId(int id){
        for (Tarefa tarefa : tarefas){
            if(tarefa.getId() == id){
                return tarefa;
            }
        }
        return null;
    }

    public void remover(Tarefa tarefa){
        tarefas.remove(tarefa);
    }
}
