package br.com.todolist.service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import br.com.todolist.dto.TarefaRequest;
import br.com.todolist.dto.TarefaResponse;
import br.com.todolist.exception.CategoriaNaoEncontradaException;
import br.com.todolist.exception.HorarioInvalidoException;
import br.com.todolist.exception.TarefaNaoEncontradaException;
import br.com.todolist.model.Categoria;
import br.com.todolist.model.Prioridade;
import br.com.todolist.model.Tarefa;
import br.com.todolist.repository.CategoriaRepository;
import br.com.todolist.repository.TarefaRepository;
import br.com.todolist.repository.TarefaSpecification;

@Service
public class TarefaService {

    private final TarefaRepository repository;
    private final CategoriaRepository categoriaRepository;

    public TarefaService(TarefaRepository repository, CategoriaRepository categoriaRepository) {
        this.repository = repository;
        this.categoriaRepository = categoriaRepository;
    }

    public TarefaResponse adicionarTarefa(TarefaRequest request) {
        validarHorarios(request.horaInicio(), request.horaFim());

        Prioridade prioridade = request.prioridade() != null ? request.prioridade() : Prioridade.MEDIA;
        Categoria categoria = buscarCategoriaOpcional(request.categoriaId());

        Tarefa tarefa = new Tarefa(
                request.descricao().trim(),
                request.dataVencimento(),
                request.horaInicio(),
                request.horaFim(),
                prioridade,
                categoria
        );

        Tarefa salva = repository.save(tarefa);
        return TarefaResponse.from(salva);
    }

    public List<TarefaResponse> listarTarefas(
            Boolean concluida,
            Prioridade prioridade,
            Integer categoriaId,
            LocalDate dataVencimento,
            String busca) {
        Specification<Tarefa> spec = TarefaSpecification.comFiltros(
                concluida, prioridade, categoriaId, dataVencimento, busca
        );

        return repository.findAll(spec, Sort.by("id"))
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
        Prioridade prioridade = request.prioridade() != null ? request.prioridade() : Prioridade.MEDIA;
        Categoria categoria = buscarCategoriaOpcional(request.categoriaId());

        tarefa.setDescricao(request.descricao().trim());
        tarefa.setDataVencimento(request.dataVencimento());
        tarefa.setHoraInicio(request.horaInicio());
        tarefa.setHoraFim(request.horaFim());
        tarefa.setPrioridade(prioridade);
        tarefa.setCategoria(categoria);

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

    private Categoria buscarCategoriaOpcional(Integer categoriaId) {
        if (categoriaId == null) {
            return null;
        }
        return categoriaRepository.findById(categoriaId)
                .orElseThrow(() -> new CategoriaNaoEncontradaException(categoriaId));
    }
}