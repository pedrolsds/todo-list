package br.com.todolist.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.todolist.model.Tarefa;

public interface TarefaRepository extends JpaRepository<Tarefa, Integer> {
}