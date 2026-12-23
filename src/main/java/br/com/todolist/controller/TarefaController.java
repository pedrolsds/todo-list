package br.com.todolist.controller;

import java.net.URI;
import java.time.LocalDate;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.com.todolist.dto.TarefaRequest;
import br.com.todolist.dto.TarefaResponse;
import br.com.todolist.model.Prioridade;
import br.com.todolist.service.TarefaService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/tarefas")
@Tag(name = "Tarefas", description = "Cadastro, listagem com filtros, edição, alternância de conclusão e remoção de tarefas")

public class TarefaController {

    private final TarefaService service;

    public TarefaController(TarefaService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<TarefaResponse>> listarTarefas(
    @RequestParam(required = false) Boolean concluida,
    @RequestParam(required = false) Prioridade prioridade,
    @RequestParam(required = false) Integer categoriaId,
    @RequestParam(required = false) LocalDate dataVencimento,
    @RequestParam(required = false) String busca) {
        return ResponseEntity.ok(
        service.listarTarefas(concluida, prioridade, categoriaId, dataVencimento, busca)
        );
    }

    @PostMapping
    public ResponseEntity<TarefaResponse> adicionarTarefa(@Valid @RequestBody TarefaRequest request) {
        TarefaResponse criada = service.adicionarTarefa(request);
        URI location = URI.create("/tarefas/" + criada.id());
        return ResponseEntity.created(location).body(criada);
    }

    @PutMapping("/{id}/alternar")
    public ResponseEntity<TarefaResponse> alternarConclusao(@PathVariable int id) {
        return ResponseEntity.ok(service.alternarConclusao(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TarefaResponse> editarTarefa(@PathVariable int id, @Valid @RequestBody TarefaRequest request) {
        return ResponseEntity.ok(service.editarTarefa(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removerTarefa(@PathVariable int id) {
        service.removerTarefa(id);
        return ResponseEntity.noContent().build();
    }
}