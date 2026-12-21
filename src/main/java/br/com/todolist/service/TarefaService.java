package br.com.todolist.service;

import java.util.List;

import org.springframework.stereotype.Service;

import br.com.todolist.model.Tarefa;
import br.com.todolist.repository.TarefaRepository;

@Service

public class TarefaService {
    private final TarefaRepository repository;
    private int proximoId = 1;

     public TarefaService(TarefaRepository repository) {
        this.repository = repository;
    }

    public void adicionarTarefa(String descricao){
        if (descricao == null || descricao.trim().isEmpty()){
            return;
        }
        Tarefa tarefa = new Tarefa(proximoId++, descricao);
        repository.salvarTarefa(tarefa);
    }

    public List<Tarefa> listarTarefas(){
        return repository.listarTodas();
    }

    public boolean concluirTarefa(int id){
        Tarefa tarefa = repository.buscarPorId(id);
        if(tarefa != null){
            tarefa.setConcluida(true);
            return true;
        }
        return false;
    }

    public boolean removerTarefa(int id){
        Tarefa tarefa = repository.buscarPorId(id);
        if(tarefa != null){
            repository.remover(tarefa);
            return true;
        }
        return false;
    }
}
