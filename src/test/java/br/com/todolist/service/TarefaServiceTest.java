package br.com.todolist.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentMatchers;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

import br.com.todolist.dto.TarefaRequest;
import br.com.todolist.dto.TarefaResponse;
import br.com.todolist.exception.CategoriaNaoEncontradaException;
import br.com.todolist.exception.HorarioInvalidoException;
import br.com.todolist.exception.TarefaNaoEncontradaException;
import br.com.todolist.model.Categoria;
import br.com.todolist.model.Prioridade;
import br.com.todolist.model.Tarefa;
import br.com.todolist.repository.CategoriaRepository;
import br.com.todolist.repository.TarefaRepository;

@ExtendWith(MockitoExtension.class)
class TarefaServiceTest {

    @Mock
    private TarefaRepository repository;

    @Mock
    private CategoriaRepository categoriaRepository;

    @InjectMocks
    private TarefaService service;

    @Test
    void deveAdicionarTarefaValidaComPrioridadeECategoria() {
        Categoria categoria = new Categoria("Estudos");
        categoria.setId(1);
        LocalDate data = LocalDate.of(2026, 12, 30);

        TarefaRequest request = new TarefaRequest(
                "  Estudar Flyway  ",
                data,
                LocalTime.of(9, 0),
                LocalTime.of(10, 30),
                Prioridade.ALTA,
                1
        );

        when(categoriaRepository.findById(1)).thenReturn(Optional.of(categoria));
        when(repository.save(any(Tarefa.class))).thenAnswer(invocacao -> {
            Tarefa tarefa = invocacao.getArgument(0);
            tarefa.setId(1);
            return tarefa;
        });

        TarefaResponse resposta = service.adicionarTarefa(request);

        assertEquals(1, resposta.id());
        assertEquals("Estudar Flyway", resposta.descricao());
        assertFalse(resposta.concluida());
        assertEquals(data, resposta.dataVencimento());
        assertEquals(LocalTime.of(9, 0), resposta.horaInicio());
        assertEquals(LocalTime.of(10, 30), resposta.horaFim());
        assertEquals(Prioridade.ALTA, resposta.prioridade());
        assertEquals(1, resposta.categoria().id());
        assertEquals("Estudos", resposta.categoria().nome());
        verify(repository).save(any(Tarefa.class));
    }

    @Test
    void deveAssumirPrioridadeMediaQuandoNaoInformada() {
        TarefaRequest request = new TarefaRequest("Ler documentação", null, null, null, null, null);
        when(repository.save(any(Tarefa.class))).thenAnswer(invocacao -> {
            Tarefa tarefa = invocacao.getArgument(0);
            tarefa.setId(2);
            return tarefa;
        });

        TarefaResponse resposta = service.adicionarTarefa(request);

        assertEquals(2, resposta.id());
        assertEquals("Ler documentação", resposta.descricao());
        assertNull(resposta.dataVencimento());
        assertNull(resposta.horaInicio());
        assertNull(resposta.horaFim());
        assertEquals(Prioridade.MEDIA, resposta.prioridade());
        assertNull(resposta.categoria());
        assertFalse(resposta.concluida());
        verify(categoriaRepository, never()).findById(any());
        verify(repository).save(any(Tarefa.class));
    }

    @Test
    void deveLancarExcecaoAoAdicionarComCategoriaInexistente() {
        TarefaRequest request = new TarefaRequest("Estudar", null, null, null, Prioridade.BAIXA, 99);
        when(categoriaRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(CategoriaNaoEncontradaException.class, () -> service.adicionarTarefa(request));
        verify(repository, never()).save(any());
    }

    @Test
    void deveLancarExcecaoQuandoHoraFimForAntesDeHoraInicio() {
        TarefaRequest request = new TarefaRequest(
                "Reunião",
                null,
                LocalTime.of(15, 0),
                LocalTime.of(14, 0),
                Prioridade.MEDIA,
                null
        );

        assertThrows(HorarioInvalidoException.class, () -> service.adicionarTarefa(request));
        verify(categoriaRepository, never()).findById(any());
        verify(repository, never()).save(any());
    }

    @Test
    void deveListarTarefasComFiltrosOrdenadasPorId() {
        Categoria categoria = new Categoria("Estudos");
        categoria.setId(1);

        Tarefa tarefa1 = new Tarefa(
                "Estudar JPA",
                LocalDate.of(2026, 12, 24),
                LocalTime.of(8, 0),
                LocalTime.of(9, 0),
                Prioridade.ALTA,
                categoria
        );
        tarefa1.setId(1);

        Tarefa tarefa2 = new Tarefa("Estudar Mockito", null, null, null, Prioridade.ALTA, categoria);
        tarefa2.setId(2);

        when(repository.findAll(ArgumentMatchers.<Specification<Tarefa>>any(), eq(Sort.by("id"))))
                .thenReturn(List.of(tarefa1, tarefa2));

        List<TarefaResponse> lista = service.listarTarefas(false, Prioridade.ALTA, 1, null, "estudar");

        assertEquals(2, lista.size());
        assertEquals(1, lista.get(0).id());
        assertEquals("Estudar JPA", lista.get(0).descricao());
        assertEquals(2, lista.get(1).id());
        assertEquals("Estudar Mockito", lista.get(1).descricao());
        verify(repository).findAll(ArgumentMatchers.<Specification<Tarefa>>any(), eq(Sort.by("id")));
    }

    @Test
    void deveAlternarConclusaoParaVerdadeiroEFalso() {
        Tarefa tarefa = new Tarefa("Estudar testes", null, null, null, Prioridade.MEDIA, null);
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
        Categoria novaCategoria = new Categoria("Trabalho");
        novaCategoria.setId(2);

        Tarefa existente = new Tarefa(
                "Descrição antiga",
                LocalDate.of(2026, 12, 24),
                LocalTime.of(8, 0),
                LocalTime.of(9, 0),
                Prioridade.BAIXA,
                null
        );
        existente.setId(1);

        LocalDate novaData = LocalDate.of(2026, 12, 28);
        TarefaRequest request = new TarefaRequest(
                "  Descrição nova  ",
                novaData,
                LocalTime.of(10, 0),
                LocalTime.of(11, 30),
                Prioridade.ALTA,
                2
        );

        when(repository.findById(1)).thenReturn(Optional.of(existente));
        when(categoriaRepository.findById(2)).thenReturn(Optional.of(novaCategoria));
        when(repository.save(any(Tarefa.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        TarefaResponse atualizada = service.editarTarefa(1, request);

        assertEquals(1, atualizada.id());
        assertEquals("Descrição nova", atualizada.descricao());
        assertEquals(novaData, atualizada.dataVencimento());
        assertEquals(LocalTime.of(10, 0), atualizada.horaInicio());
        assertEquals(LocalTime.of(11, 30), atualizada.horaFim());
        assertEquals(Prioridade.ALTA, atualizada.prioridade());
        assertEquals("Trabalho", atualizada.categoria().nome());
        verify(repository).save(existente);
    }

    @Test
    void deveLancarExcecaoAoEditarComHorarioInvalido() {
        TarefaRequest request = new TarefaRequest(
                "Reunião",
                null,
                LocalTime.of(16, 0),
                LocalTime.of(15, 0),
                Prioridade.MEDIA,
                null
        );

        assertThrows(HorarioInvalidoException.class, () -> service.editarTarefa(1, request));
        verify(repository, never()).findById(any());
        verify(categoriaRepository, never()).findById(any());
        verify(repository, never()).save(any());
    }

    @Test
    void deveLancarExcecaoAoEditarTarefaInexistente() {
        TarefaRequest request = new TarefaRequest(
                "Nova descrição",
                null,
                LocalTime.of(10, 0),
                LocalTime.of(11, 0),
                Prioridade.MEDIA,
                1
        );
        when(repository.findById(99)).thenReturn(Optional.empty());

        assertThrows(TarefaNaoEncontradaException.class, () -> service.editarTarefa(99, request));
        verify(categoriaRepository, never()).findById(any());
        verify(repository, never()).save(any());
    }

    @Test
    void deveLancarExcecaoAoEditarComCategoriaInexistente() {
        Tarefa existente = new Tarefa("Antiga", null, null, null, Prioridade.MEDIA, null);
        existente.setId(1);
        TarefaRequest request = new TarefaRequest("Nova", null, null, null, Prioridade.ALTA, 99);

        when(repository.findById(1)).thenReturn(Optional.of(existente));
        when(categoriaRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(CategoriaNaoEncontradaException.class, () -> service.editarTarefa(1, request));
        verify(repository, never()).save(any());
    }

    @Test
    void deveRemoverTarefaExistente() {
        Tarefa tarefa = new Tarefa("Remover depois", null, null, null, Prioridade.BAIXA, null);
        tarefa.setId(1);
        when(repository.findById(1)).thenReturn(Optional.of(tarefa));

        service.removerTarefa(1);

        verify(repository).delete(tarefa);
    }

    @Test
    void deveLancarExcecaoAoRemoverTarefaInexistente() {
        when(repository.findById(99)).thenReturn(Optional.empty());

        assertThrows(TarefaNaoEncontradaException.class, () -> service.removerTarefa(99));
        verify(repository, never()).delete(any(Tarefa.class));

    }
}