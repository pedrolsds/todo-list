package br.com.todolist.exception;

public class TarefaNaoEncontradaException extends RuntimeException {
    public TarefaNaoEncontradaException(int id){
        super("Tarefa não encontrada com o ID: " + id);
    }
}
