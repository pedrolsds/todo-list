package br.com.todolist.service;

import java.util.List;

import br.com.todolist.model.Tarefa;
import br.com.todolist.repository.TarefaRepository;

public class TarefaService {
    private TarefaRepository repository = new TarefaRepository();
    private int proximoId = 1;

    public void AdicionarTarefa(String descricao){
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
