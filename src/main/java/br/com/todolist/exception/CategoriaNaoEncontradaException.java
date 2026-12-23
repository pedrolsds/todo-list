package br.com.todolist.exception;

public class CategoriaNaoEncontradaException extends RuntimeException {
    public CategoriaNaoEncontradaException(int id){
        super("Categoria não encontrada com o ID: " + id);
    }
}
