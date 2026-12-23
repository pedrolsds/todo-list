package br.com.todolist.exception;

public class CategoriaDuplicadaException extends RuntimeException {
    public CategoriaDuplicadaException(String nome){
        super("Já existe uma categoria com o nome: " + nome);
    }
}
