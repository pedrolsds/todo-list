package br.com.todolist.exception;

public class HorarioInvalidoException extends RuntimeException {
    public HorarioInvalidoException(String mensagem){
        super(mensagem);
    }
}
