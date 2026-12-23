package br.com.todolist.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;

import br.com.todolist.dto.TarefaRequest;
import br.com.todolist.dto.TarefaResponse;
import br.com.todolist.exception.HorarioInvalidoException;
import br.com.todolist.exception.TarefaNaoEncontradaException;
import br.com.todolist.model.Tarefa;
import br.com.todolist.repository.TarefaRepository;

@ExtendWith(MockitoExtension.class)
class TarefaServiceTest {

    @Mock
    private TarefaRepository repository;

    @InjectMocks
    private TarefaService service;

    @Test
    void deveAdicionarTarefaValidaRemovendoEspacos() {
        TarefaRequest request = new TarefaRequest(
                "  Estudar Flyway  ",
                LocalTime.of(9, 0),
                LocalTime.of(10, 30)
        );
        when(repository.save(any(Tarefa.class))).thenAnswer(invocacao -> {
            Tarefa tarefa = invocacao.getArgument(0);
            tarefa.setId(1);
            return tarefa;
        });

        TarefaResponse resposta = service.adicionarTarefa(request);

        assertEquals(1, resposta.id());
        assertEquals("Estudar Flyway", resposta.descricao());
        assertFalse(resposta.concluida());
        assertEquals(LocalTime.of(9, 0), resposta.horaInicio());
        assertEquals(LocalTime.of(10, 30), resposta.horaFim());
        verify(repository).save(any(Tarefa.class));
    }

    @Test
    void deveAdicionarTarefaSemHorarios() {
        TarefaRequest request = new TarefaRequest("Ler documentação", null, null);
        when(repository.save(any(Tarefa.class))).thenAnswer(invocacao -> {
            Tarefa tarefa = invocacao.getArgument(0);
            tarefa.setId(2);
            return tarefa;
        });

        TarefaResponse resposta = service.adicionarTarefa(request);

        assertEquals(2, resposta.id());
        assertEquals("Ler documentação", resposta.descricao());
        assertNull(resposta.horaInicio());
        assertNull(resposta.horaFim());
        assertFalse(resposta.concluida());
        verify(repository).save(any(Tarefa.class));
    }

    @Test
    void deveLancarExcecaoQuandoHoraFimForAntesDeHoraInicio() {
        TarefaRequest request = new TarefaRequest(
                "Reunião",
                LocalTime.of(15, 0),
                LocalTime.of(14, 0)
        );

        assertThrows(HorarioInvalidoException.class, () -> service.adicionarTarefa(request));
        verify(repository, never()).save(any());
    }

    @Test
    void deveListarTarefasOrdenadasPorId() {
        Tarefa tarefa1 = new Tarefa("Primeira tarefa", LocalTime.of(8, 0), LocalTime.of(9, 0));
        tarefa1.setId(1);
        Tarefa tarefa2 = new Tarefa("Segunda tarefa", null, null);
        tarefa2.setId(2);

        when(repository.findAll(Sort.by("id"))).thenReturn(List.of(tarefa1, tarefa2));

        List<TarefaResponse> lista = service.listarTarefas();

        assertEquals(2, lista.size());
        assertEquals(1, lista.get(0).id());
        assertEquals("Primeira tarefa", lista.get(0).descricao());
        assertEquals(2, lista.get(1).id());
        assertEquals("Segunda tarefa", lista.get(1).descricao());
    }

    @Test
    void deveAlternarConclusaoParaVerdadeiroEFalso() {
        Tarefa tarefa = new Tarefa("Estudar testes", null, null);
        tarefa.setId(1);

        when(repository.findById(1)).thenReturn(Optional.of(tarefa));
        when(repository.save(any(Tarefa.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        TarefaResponse marcada = service.alternarConclusao(1);
        assertTrue(marcada.concluida());

        TarefaResponse desmarcada = service.alternarConclusao(1);
        assertFalse(desmarcada.concluida());

        verify(repository, times(2)).save(tarefa);
    }

    @Test
    void deveLancarExcecaoAoAlternarTarefaInexistente() {
        when(repository.findById(99)).thenReturn(Optional.empty());

        assertThrows(TarefaNaoEncontradaException.class, () -> service.alternarConclusao(99));
        verify(repository, never()).save(any());
    }

    @Test
    void deveEditarTarefaValida() {
        Tarefa existente = new Tarefa("Descrição antiga", LocalTime.of(8, 0), LocalTime.of(9, 0));
        existente.setId(1);
        TarefaRequest request = new TarefaRequest(
                "  Descrição nova  ",
                LocalTime.of(10, 0),
                LocalTime.of(11, 30)
        );

        when(repository.findById(1)).thenReturn(Optional.of(existente));
        when(repository.save(any(Tarefa.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        TarefaResponse atualizada = service.editarTarefa(1, request);

        assertEquals(1, atualizada.id());
        assertEquals("Descrição nova", atualizada.descricao());
        assertEquals(LocalTime.of(10, 0), atualizada.horaInicio());
        assertEquals(LocalTime.of(11, 30), atualizada.horaFim());
        verify(repository).save(existente);
    }

    @Test
    void deveLancarExcecaoAoEditarComHorarioInvalido() {
        TarefaRequest request = new TarefaRequest(
                "Reunião",
                LocalTime.of(16, 0),
                LocalTime.of(15, 0)
        );

        assertThrows(HorarioInvalidoException.class, () -> service.editarTarefa(1, request));
        verify(repository, never()).findById(any());
        verify(repository, never()).save(any());
    }

    @Test
    void deveLancarExcecaoAoEditarTarefaInexistente() {
        TarefaRequest request = new TarefaRequest(
                "Nova descrição",
                LocalTime.of(10, 0),
                LocalTime.of(11, 0)
        );
        when(repository.findById(99)).thenReturn(Optional.empty());

        assertThrows(TarefaNaoEncontradaException.class, () -> service.editarTarefa(99, request));
        verify(repository, never()).save(any());
    }

    @Test
    void deveRemoverTarefaExistente() {
        Tarefa tarefa = new Tarefa("Remover depois", null, null);
        tarefa.setId(1);
        when(repository.findById(1)).thenReturn(Optional.of(tarefa));

        service.removerTarefa(1);

        verify(repository).delete(tarefa);
    }

    @Test
    void deveLancarExcecaoAoRemoverTarefaInexistente() {
        when(repository.findById(99)).thenReturn(Optional.empty());

        assertThrows(TarefaNaoEncontradaException.class, () -> service.removerTarefa(99));
        verify(repository, never()).delete(any());
    }
}