package br.com.todolist.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import br.com.todolist.dto.CategoriaRequest;
import br.com.todolist.dto.CategoriaResponse;
import br.com.todolist.exception.CategoriaDuplicadaException;
import br.com.todolist.exception.CategoriaNaoEncontradaException;
import br.com.todolist.model.Categoria;
import br.com.todolist.repository.CategoriaRepository;

@Service
public class CategoriaService {

    private final CategoriaRepository repository;

    public CategoriaService(CategoriaRepository repository) {
        this.repository = repository;
    }

    public List<CategoriaResponse> listarCategorias() {
        return repository.findAll(Sort.by("nome"))
                .stream()
                .map(CategoriaResponse::from)
                .toList();
    }

    public CategoriaResponse criarCategoria(CategoriaRequest request) {
        String nomeLimpo = request.nome().trim();
        if (repository.existsByNomeIgnoreCase(nomeLimpo)) {
            throw new CategoriaDuplicadaException(nomeLimpo);
        }

        Categoria salva = repository.save(new Categoria(nomeLimpo));
        return CategoriaResponse.from(salva);
    }

    public void removerCategoria(int id) {
        Categoria categoria = repository.findById(id)
                .orElseThrow(() -> new CategoriaNaoEncontradaException(id));
        repository.delete(categoria);
    }
}