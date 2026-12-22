package br.com.todolist.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.todolist.model.Tarefa;
import br.com.todolist.service.TarefaService;

@RestController
@RequestMapping("/tarefas")

public class TarefaController {
    private final TarefaService service;

    public TarefaController(TarefaService service) {
        this.service = service;
    }

    @GetMapping
    public List<Tarefa> listarTarefas() {
        return service.listarTarefas();
    }

    @PostMapping
    public boolean adicionarTarefa(@RequestBody Tarefa novaTarefa) {
        return service.adicionarTarefa(novaTarefa.getDescricao(), novaTarefa.getHoraInicio(), novaTarefa.getHoraFim());
    }

    @PutMapping("/{id}/alternar")
    public boolean alternarConclusao(@PathVariable int id) {
        return service.alternarConclusao(id);
    }

    @PutMapping("/{id}")
    public boolean editarTarefa(@PathVariable int id, @RequestBody Tarefa dadosAtualizados) {
        return service.editarTarefa(id, dadosAtualizados.getDescricao(), dadosAtualizados.getHoraInicio(), dadosAtualizados.getHoraFim());
    }


    @DeleteMapping("/{id}")
    public boolean removerTarefa(@PathVariable int id) {
        return service.removerTarefa(id);
    }

}
