package br.com.todolist.service;

import java.time.LocalTime;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import br.com.todolist.dto.TarefaRequest;
import br.com.todolist.dto.TarefaResponse;
import br.com.todolist.exception.HorarioInvalidoException;
import br.com.todolist.exception.TarefaNaoEncontradaException;
import br.com.todolist.model.Tarefa;
import br.com.todolist.repository.TarefaRepository;

@Service
public class TarefaService {

    private final TarefaRepository repository;

    public TarefaService(TarefaRepository repository) {
        this.repository = repository;
    }

    public TarefaResponse adicionarTarefa(TarefaRequest request) {
        validarHorarios(request.horaInicio(), request.horaFim());

        Tarefa tarefa = new Tarefa(
                request.descricao().trim(),
                request.horaInicio(),
                request.horaFim()
        );
        Tarefa salva = repository.save(tarefa);
        return TarefaResponse.from(salva);
    }

    public List<TarefaResponse> listarTarefas() {
        return repository.findAll(Sort.by("id"))
                .stream()
                .map(TarefaResponse::from)
                .toList();
    }

    public TarefaResponse alternarConclusao(int id) {
        Tarefa tarefa = buscarOuLancarExcecao(id);
        tarefa.setConcluida(!tarefa.isConcluida());
        Tarefa atualizada = repository.save(tarefa);
        return TarefaResponse.from(atualizada);
    }

    public TarefaResponse editarTarefa(int id, TarefaRequest request) {
        validarHorarios(request.horaInicio(), request.horaFim());

        Tarefa tarefa = buscarOuLancarExcecao(id);
        tarefa.setDescricao(request.descricao().trim());
        tarefa.setHoraInicio(request.horaInicio());
        tarefa.setHoraFim(request.horaFim());

        Tarefa atualizada = repository.save(tarefa);
        return TarefaResponse.from(atualizada);
    }

    public void removerTarefa(int id) {
        Tarefa tarefa = buscarOuLancarExcecao(id);
        repository.delete(tarefa);
    }

    private void validarHorarios(LocalTime horaInicio, LocalTime horaFim) {
        if (horaInicio != null && horaFim != null && horaFim.isBefore(horaInicio)) {
            throw new HorarioInvalidoException("O horário de término não pode ser antes do início.");
        }
    }

    private Tarefa buscarOuLancarExcecao(int id) {
        return repository.findById(id)
                .orElseThrow(() -> new TarefaNaoEncontradaException(id));
    }
}