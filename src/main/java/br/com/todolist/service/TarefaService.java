package br.com.todolist.service;

import java.time.LocalTime;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import br.com.todolist.model.Tarefa;
import br.com.todolist.repository.TarefaRepository;

@Service

public class TarefaService {
    private final TarefaRepository repository;

     public TarefaService(TarefaRepository repository) {
        this.repository = repository;
    }

    public boolean adicionarTarefa(String descricao, LocalTime horaInicio, LocalTime horaFim){
        if (descricao == null || descricao.trim().isEmpty()){
            return false;
        }

        if (horaInicio != null && horaFim != null && horaFim.isBefore(horaInicio)) {
            return false; // Impede término antes do início
        }
        Tarefa tarefa = new Tarefa(descricao.trim(), horaInicio, horaFim);
        repository.save(tarefa);
        return true;
    }

    public List<Tarefa> listarTarefas(){
        return repository.findAll(Sort.by("id"));
    }

    public boolean alternarConclusao(int id){
        Tarefa tarefa = repository.findById(id).orElse(null);
        if(tarefa != null){
            tarefa.setConcluida(!tarefa.isConcluida());
            repository.save(tarefa);
            return true;
        }
        return false;
    }

    public boolean editarTarefa(int id, String novaDescricao, LocalTime horaInicio, LocalTime horaFim){
        if (novaDescricao == null || novaDescricao.trim().isEmpty()){
            return false;
        }

        if (horaInicio != null && horaFim != null && horaFim.isBefore(horaInicio)) {
            return false;
        }
        Tarefa tarefa = repository.findById(id).orElse(null);
        if(tarefa == null){
            return false;
        }
        tarefa.setDescricao(novaDescricao.trim());
        tarefa.setHoraInicio(horaInicio);
        tarefa.setHoraFim(horaFim);
        repository.save(tarefa);

        return true;
    }

    public boolean removerTarefa(int id){
        Tarefa tarefa = repository.findById(id).orElse(null);
        if(tarefa != null){
            repository.delete(tarefa);
            return true;
        }
        return false;
    }
}
