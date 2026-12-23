package br.com.todolist.dto;

import br.com.todolist.model.Categoria;

public record CategoriaResponse(int id, String nome) {
    public static CategoriaResponse from(Categoria categoria) {
        return new CategoriaResponse(categoria.getId(), categoria.getNome());
    }
}