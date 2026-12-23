package br.com.todolist.exception;

import java.time.LocalDateTime;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import br.com.todolist.dto.ErroResponse;

@RestControllerAdvice

public class GlobalExceptionHandler {

    @ExceptionHandler(TarefaNaoEncontradaException.class)

    public ResponseEntity<ErroResponse> idNaoEncontrado(TarefaNaoEncontradaException ex){
        ErroResponse erro = new ErroResponse(HttpStatus.NOT_FOUND.value(), "Não encontrado", ex.getMessage(), LocalDateTime.now());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(erro);
    }

    @ExceptionHandler(HorarioInvalidoException.class)

    public ResponseEntity<ErroResponse> horarioInvalido(HorarioInvalidoException ex){
          ErroResponse erro = new ErroResponse(HttpStatus.BAD_REQUEST.value(), "Requisição inválida", ex.getMessage(), LocalDateTime.now());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(erro);
    } 

    @ExceptionHandler(MethodArgumentNotValidException.class)

    public  ResponseEntity<ErroResponse> falhaNoValid(MethodArgumentNotValidException ex){
        String mensagem = ex.getBindingResult()
        .getFieldErrors()
        .stream()
        .map(erroCampo -> erroCampo.getDefaultMessage())
        .collect(Collectors.joining(" "));

        ErroResponse erro = new ErroResponse(
            HttpStatus.BAD_REQUEST.value(),
            "Requisição inválida",
            mensagem,
            LocalDateTime.now());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(erro);
    }

     @ExceptionHandler(CategoriaNaoEncontradaException.class)

    public  ResponseEntity<ErroResponse> categoriaNaoEncontrada(CategoriaNaoEncontradaException ex){
        ErroResponse erro = new ErroResponse(HttpStatus.NOT_FOUND.value(), "Não encontrado", ex.getMessage(), LocalDateTime.now());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(erro);
    }

    @ExceptionHandler(CategoriaDuplicadaException.class)

    public  ResponseEntity<ErroResponse> categoriaNaoEncontrada(CategoriaDuplicadaException ex){
        ErroResponse erro = new ErroResponse(HttpStatus.CONFLICT.value(), "Conflito", ex.getMessage(), LocalDateTime.now());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(erro);
    }

}
