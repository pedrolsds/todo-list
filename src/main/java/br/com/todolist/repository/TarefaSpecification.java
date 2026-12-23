package br.com.todolist.repository;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.jpa.domain.Specification;

import br.com.todolist.model.Prioridade;
import br.com.todolist.model.Tarefa;
import jakarta.persistence.criteria.Predicate;

public class TarefaSpecification {

    private TarefaSpecification() {
    }

    public static Specification<Tarefa> comFiltros(
            Boolean concluida,
            Prioridade prioridade,
            Integer categoriaId,
            LocalDate dataVencimento,
            String busca) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (concluida != null) {
                predicates.add(cb.equal(root.get("concluida"), concluida));
            }
            if (prioridade != null) {
                predicates.add(cb.equal(root.get("prioridade"), prioridade));
            }
            if (categoriaId != null) {
                predicates.add(cb.equal(root.get("categoria").get("id"), categoriaId));
            }
            if (dataVencimento != null) {
                predicates.add(cb.equal(root.get("dataVencimento"), dataVencimento));
            }
            if (busca != null && !busca.isBlank()) {
                predicates.add(cb.like(
                        cb.lower(root.get("descricao")),
                        "%" + busca.trim().toLowerCase() + "%"
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}