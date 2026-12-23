package br.com.todolist.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;

import br.com.todolist.dto.CategoriaRequest;
import br.com.todolist.dto.CategoriaResponse;
import br.com.todolist.exception.CategoriaDuplicadaException;
import br.com.todolist.exception.CategoriaNaoEncontradaException;
import br.com.todolist.model.Categoria;
import br.com.todolist.repository.CategoriaRepository;

@ExtendWith(MockitoExtension.class)
class CategoriaServiceTest {

    @Mock
    private CategoriaRepository repository;

    @InjectMocks
    private CategoriaService service;

    @Test
    void deveListarCategoriasOrdenadasPorNome() {
        Categoria cat1 = new Categoria("Estudos");
        cat1.setId(1);
        Categoria cat2 = new Categoria("Trabalho");
        cat2.setId(2);

        when(repository.findAll(Sort.by("nome"))).thenReturn(List.of(cat1, cat2));

        List<CategoriaResponse> lista = service.listarCategorias();

        assertEquals(2, lista.size());
        assertEquals("Estudos", lista.get(0).nome());
        assertEquals("Trabalho", lista.get(1).nome());
    }

    @Test
    void deveCriarCategoriaValidaRemovendoEspacos() {
        CategoriaRequest request = new CategoriaRequest("  Projetos  ");
        when(repository.existsByNomeIgnoreCase("Projetos")).thenReturn(false);
        when(repository.save(any(Categoria.class))).thenAnswer(invocacao -> {
            Categoria categoria = invocacao.getArgument(0);
            categoria.setId(5);
            return categoria;
        });

        CategoriaResponse resposta = service.criarCategoria(request);

        assertEquals(5, resposta.id());
        assertEquals("Projetos", resposta.nome());
        verify(repository).save(any(Categoria.class));
    }

    @Test
    void deveLancarExcecaoAoCriarCategoriaDuplicada() {
        CategoriaRequest request = new CategoriaRequest("  Estudos ");
        when(repository.existsByNomeIgnoreCase("Estudos")).thenReturn(true);

        assertThrows(CategoriaDuplicadaException.class, () -> service.criarCategoria(request));
        verify(repository, never()).save(any());
    }

    @Test
    void deveRemoverCategoriaExistente() {
        Categoria categoria = new Categoria("Pessoal");
        categoria.setId(3);
        when(repository.findById(3)).thenReturn(Optional.of(categoria));

        service.removerCategoria(3);

        verify(repository).delete(categoria);
    }

    @Test
    void deveLancarExcecaoAoRemoverCategoriaInexistente() {
        when(repository.findById(99)).thenReturn(Optional.empty());

        assertThrows(CategoriaNaoEncontradaException.class, () -> service.removerCategoria(99));
        verify(repository, never()).delete(any());
    }
}