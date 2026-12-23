package br.com.todolist.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.todolist.model.Categoria;

public interface CategoriaRepository extends JpaRepository<Categoria, Integer> {
    boolean existsByNomeIgnoreCase(String nome);
}