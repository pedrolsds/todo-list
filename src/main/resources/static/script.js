const API_URL = "/tarefas";

const form = document.getElementById("form-tarefa");
const input = document.getElementById("input-tarefa");
const inputInicio = document.getElementById("input-inicio");
const inputFim = document.getElementById("input-fim");
const btnAdicionar = document.getElementById("btn-adicionar");
const lista = document.getElementById("lista-tarefas");
const dataHoje = document.getElementById("data-hoje");
const btnTema = document.getElementById("btn-tema");
const resumoTexto = document.getElementById("resumo-texto");
const resumoPorcentagem = document.getElementById("resumo-porcentagem");
const barraPreenchimento = document.getElementById("barra-preenchimento");
const contTodas = document.getElementById("cont-todas");
const contPendentes = document.getElementById("cont-pendentes");
const contConcluidas = document.getElementById("cont-concluidas");
const botoesFiltro = document.querySelectorAll(".btn-filtro");
const aviso = document.getElementById("aviso");

const ICONE_CHECK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>`;
const ICONE_LAPIS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
const ICONE_LIXEIRA = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg>`;
const ICONE_RELOGIO = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`;
const ICONE_VAZIO = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 12l2 2 4-4"/></svg>`;

let todasTarefas = [];
let filtroAtual = "todas";
let tarefaEditandoId = null;
let timerAviso;

// 1. COMUNICAÇÃO COM A API JAVA
async function carregarTarefas() {
    try {
        const resposta = await fetch(API_URL);
        if (!resposta.ok) {
            throw new Error(`Erro ao carregar tarefas: ${resposta.status}`);
        }

        todasTarefas = await resposta.json();
        atualizarPainel();
        renderizarLista();
    } catch (erro) {
        console.error(erro);
        mostrarAviso("Não foi possível conectar ao servidor.", true);
        renderizarVazio("Não foi possível carregar as tarefas.");
    }
}

async function adicionarTarefa(descricao, horaInicio, horaFim) {
    try {
        const resposta = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                descricao,
                horaInicio: horaInicio || null,
                horaFim: horaFim || null
            })
        });

        if (!resposta.ok) {
            throw new Error(`Erro ao adicionar tarefa: ${resposta.status}`);
        }

        const salvou = await resposta.json();
        if (!salvou) {
            mostrarAviso("Verifique os dados: o término não pode ser antes do início.", true);
            return false;
        }

        await carregarTarefas();
        return true;
    } catch (erro) {
        console.error(erro);
        mostrarAviso("Erro ao adicionar tarefa.", true);
        return false;
    }
}

async function alternarTarefa(id) {
    try {
        const resposta = await fetch(`${API_URL}/${id}/alternar`, {
            method: "PUT"
        });

        if (!resposta.ok) {
            throw new Error(`Erro ao atualizar status da tarefa: ${resposta.status}`);
        }

        const alterou = await resposta.json();
        if (!alterou) {
            mostrarAviso("Tarefa não encontrada.", true);
            return;
        }

        await carregarTarefas();
    } catch (erro) {
        console.error(erro);
        mostrarAviso("Erro ao atualizar tarefa.", true);
    }
}

async function editarTarefa(id, descricao, horaInicio, horaFim) {
    try {
        const resposta = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                descricao,
                horaInicio: horaInicio || null,
                horaFim: horaFim || null
            })
        });

        if (!resposta.ok) {
            throw new Error(`Erro ao editar tarefa: ${resposta.status}`);
        }

        const editou = await resposta.json();
        if (!editou) {
            mostrarAviso("Verifique os dados: o término não pode ser antes do início.", true);
            return false;
        }

        tarefaEditandoId = null;
        await carregarTarefas();
        mostrarAviso("Tarefa atualizada.");
        return true;
    } catch (erro) {
        console.error(erro);
        mostrarAviso("Erro ao editar tarefa.", true);
        return false;
    }
}

async function removerTarefa(id) {
    try {
        const resposta = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!resposta.ok) {
            throw new Error(`Erro ao remover tarefa: ${resposta.status}`);
        }

        const removeu = await resposta.json();
        if (!removeu) {
            mostrarAviso("Tarefa não encontrada.", true);
            return;
        }

        if (tarefaEditandoId === id) {
            tarefaEditandoId = null;
        }

        await carregarTarefas();
    } catch (erro) {
        console.error(erro);
        mostrarAviso("Erro ao remover tarefa.", true);
    }
}

// 2. FORMATAÇÃO E VALIDAÇÃO DE HORÁRIOS
function formatarHora(hora) {
    return hora ? String(hora).slice(0, 5) : "";
}

function formatarIntervaloHorario(inicio, fim) {
    const hInicio = formatarHora(inicio);
    const hFim = formatarHora(fim);

    if (hInicio && hFim) return `${hInicio} – ${hFim}`;
    if (hInicio) return `Início ${hInicio}`;
    if (hFim) return `Término ${hFim}`;
    return "";
}

function validarHorarios(horaInicio, horaFim) {
    if (horaInicio && horaFim && horaFim < horaInicio) {
        mostrarAviso("O horário de término não pode ser antes do início.", true);
        return false;
    }
    return true;
}

// 3. ATUALIZAÇÃO DE CONTADORES, PROGRESSO E FILTROS
function atualizarPainel() {
    const total = todasTarefas.length;
    const concluidas = todasTarefas.filter((t) => t.concluida).length;
    const pendentes = total - concluidas;
    const porcentagem = total === 0 ? 0 : Math.round((concluidas / total) * 100);

    contTodas.textContent = total;
    contPendentes.textContent = pendentes;
    contConcluidas.textContent = concluidas;

    if (total === 0) {
        resumoTexto.textContent = "Nenhuma tarefa ainda";
    } else {
        const rotulo = concluidas === 1 ? "concluída" : "concluídas";
        resumoTexto.textContent = `${concluidas} de ${total} ${rotulo}`;
    }

    resumoPorcentagem.textContent = `${porcentagem}%`;
    barraPreenchimento.style.width = `${porcentagem}%`;
}

function obterTarefasFiltradas() {
    if (filtroAtual === "pendentes") {
        return todasTarefas.filter((t) => !t.concluida);
    }
    if (filtroAtual === "concluidas") {
        return todasTarefas.filter((t) => t.concluida);
    }
    return todasTarefas;
}

// 4. RENDERIZAÇÃO DA LISTA
function renderizarVazio(mensagem) {
    lista.innerHTML = "";
    const itemVazio = document.createElement("li");
    itemVazio.classList.add("vazio");
    itemVazio.innerHTML = ICONE_VAZIO;

    const texto = document.createElement("span");
    texto.textContent = mensagem;
    itemVazio.appendChild(texto);

    lista.appendChild(itemVazio);
}

function criarItemEdicao(tarefa) {
    const item = document.createElement("li");
    item.classList.add("tarefa-item", "editando");

    const formEdicao = document.createElement("form");
    formEdicao.classList.add("form-edicao");

    const inputDesc = document.createElement("input");
    inputDesc.type = "text";
    inputDesc.classList.add("input-edicao");
    inputDesc.value = tarefa.descricao;
    inputDesc.maxLength = 160;
    inputDesc.required = true;
    inputDesc.setAttribute("aria-label", "Editar descrição da tarefa");

    const rodape = document.createElement("div");
    rodape.classList.add("edicao-rodape");

    const horarios = document.createElement("div");
    horarios.classList.add("edicao-horarios");

    const labelInicio = document.createElement("label");
    labelInicio.classList.add("campo-hora");
    const spanInicio = document.createElement("span");
    spanInicio.textContent = "Início";
    const inputEditInicio = document.createElement("input");
    inputEditInicio.type = "time";
    inputEditInicio.value = formatarHora(tarefa.horaInicio);
    labelInicio.appendChild(spanInicio);
    labelInicio.appendChild(inputEditInicio);

    const labelFim = document.createElement("label");
    labelFim.classList.add("campo-hora");
    const spanFim = document.createElement("span");
    spanFim.textContent = "Término";
    const inputEditFim = document.createElement("input");
    inputEditFim.type = "time";
    inputEditFim.value = formatarHora(tarefa.horaFim);
    labelFim.appendChild(spanFim);
    labelFim.appendChild(inputEditFim);

    horarios.appendChild(labelInicio);
    horarios.appendChild(labelFim);

    const botoes = document.createElement("div");
    botoes.classList.add("edicao-botoes");

    const btnCancelar = document.createElement("button");
    btnCancelar.type = "button";
    btnCancelar.classList.add("btn-cancelar");
    btnCancelar.textContent = "Cancelar";
    btnCancelar.addEventListener("click", () => {
        tarefaEditandoId = null;
        renderizarLista();
    });

    const btnSalvar = document.createElement("button");
    btnSalvar.type = "submit";
    btnSalvar.classList.add("btn-salvar");
    btnSalvar.textContent = "Salvar";

    botoes.appendChild(btnCancelar);
    botoes.appendChild(btnSalvar);

    rodape.appendChild(horarios);
    rodape.appendChild(botoes);

    formEdicao.appendChild(inputDesc);
    formEdicao.appendChild(rodape);

    formEdicao.addEventListener("keydown", (evento) => {
        if (evento.key === "Escape") {
            tarefaEditandoId = null;
            renderizarLista();
        }
    });

    formEdicao.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const novaDescricao = inputDesc.value.trim();
        const novoInicio = inputEditInicio.value || null;
        const novoFim = inputEditFim.value || null;

        if (!novaDescricao) {
            mostrarAviso("A descrição não pode ficar vazia.", true);
            return;
        }
        if (!validarHorarios(novoInicio, novoFim)) {
            return;
        }

        btnSalvar.disabled = true;
        try {
            await editarTarefa(tarefa.id, novaDescricao, novoInicio, novoFim);
        } finally {
            btnSalvar.disabled = false;
        }
    });

    item.appendChild(formEdicao);
    return item;
}

function renderizarLista() {
    const tarefasVisiveis = obterTarefasFiltradas();
    lista.innerHTML = "";

    if (tarefasVisiveis.length === 0) {
        const mensagens = {
            todas: "Nenhuma tarefa cadastrada ainda.",
            pendentes: "Nenhuma tarefa pendente.",
            concluidas: "Nenhuma tarefa concluída ainda."
        };
        renderizarVazio(mensagens[filtroAtual]);
        return;
    }

    for (const tarefa of tarefasVisiveis) {
        if (tarefa.id === tarefaEditandoId) {
            const itemEdicao = criarItemEdicao(tarefa);
            lista.appendChild(itemEdicao);
            const campo = itemEdicao.querySelector(".input-edicao");
            campo.focus();
            campo.setSelectionRange(campo.value.length, campo.value.length);
            continue;
        }

        const item = document.createElement("li");
        item.classList.add("tarefa-item");
        if (tarefa.concluida) {
            item.classList.add("concluida");
        }

        const btnCheck = document.createElement("button");
        btnCheck.type = "button";
        btnCheck.classList.add("btn-check");
        btnCheck.innerHTML = ICONE_CHECK;
        btnCheck.title = tarefa.concluida ? "Desmarcar tarefa" : "Marcar como concluída";
        btnCheck.setAttribute("aria-label", btnCheck.title);
        btnCheck.addEventListener("click", () => alternarTarefa(tarefa.id));

        const conteudo = document.createElement("div");
        conteudo.classList.add("tarefa-conteudo");

        const texto = document.createElement("span");
        texto.classList.add("tarefa-texto");
        texto.textContent = tarefa.descricao;
        conteudo.appendChild(texto);

        const horarioFormatado = formatarIntervaloHorario(tarefa.horaInicio, tarefa.horaFim);
        if (horarioFormatado) {
            const spanHorario = document.createElement("span");
            spanHorario.classList.add("tarefa-horario");
            spanHorario.innerHTML = ICONE_RELOGIO;
            const textoHorario = document.createElement("span");
            textoHorario.textContent = horarioFormatado;
            spanHorario.appendChild(textoHorario);
            conteudo.appendChild(spanHorario);
        }

        const acoes = document.createElement("div");
        acoes.classList.add("acoes-item");

        const btnEditar = document.createElement("button");
        btnEditar.type = "button";
        btnEditar.classList.add("btn-acao", "btn-editar");
        btnEditar.innerHTML = ICONE_LAPIS;
        btnEditar.title = "Editar tarefa";
        btnEditar.setAttribute("aria-label", "Editar tarefa");
        btnEditar.addEventListener("click", () => {
            tarefaEditandoId = tarefa.id;
            renderizarLista();
        });

        const btnRemover = document.createElement("button");
        btnRemover.type = "button";
        btnRemover.classList.add("btn-acao", "btn-remover");
        btnRemover.innerHTML = ICONE_LIXEIRA;
        btnRemover.title = "Remover tarefa";
        btnRemover.setAttribute("aria-label", "Remover tarefa");
        btnRemover.addEventListener("click", () => removerTarefa(tarefa.id));

        acoes.appendChild(btnEditar);
        acoes.appendChild(btnRemover);

        item.appendChild(btnCheck);
        item.appendChild(conteudo);
        item.appendChild(acoes);

        lista.appendChild(item);
    }
}

// 5. UTILITÁRIOS DE INTERFACE (AVISOS, DATA E TEMA)
function mostrarAviso(mensagem, ehErro = false) {
    clearTimeout(timerAviso);
    aviso.textContent = mensagem;
    aviso.classList.toggle("erro", ehErro);
    aviso.classList.add("visivel");

    timerAviso = setTimeout(() => {
        aviso.classList.remove("visivel");
    }, 3000);
}

function exibirDataAtual() {
    const hoje = new Date().toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long"
    });
    dataHoje.textContent = hoje.charAt(0).toUpperCase() + hoje.slice(1);
}

function inicializarTema() {
    const temaSalvo = localStorage.getItem("tema");
    if (temaSalvo === "dark") {
        document.documentElement.dataset.theme = "dark";
    }
}

// 6. EVENTOS
form.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const descricao = input.value.trim();
    const horaInicio = inputInicio.value || null;
    const horaFim = inputFim.value || null;

    if (descricao === "") {
        return;
    }
    if (!validarHorarios(horaInicio, horaFim)) {
        return;
    }

    btnAdicionar.disabled = true;
    try {
        const salvou = await adicionarTarefa(descricao, horaInicio, horaFim);
        if (salvou) {
            input.value = "";
            inputInicio.value = "";
            inputFim.value = "";
            input.focus();
        }
    } finally {
        btnAdicionar.disabled = false;
    }
});

for (const botao of botoesFiltro) {
    botao.addEventListener("click", () => {
        filtroAtual = botao.dataset.filtro;
        tarefaEditandoId = null;
        for (const b of botoesFiltro) {
            b.classList.toggle("ativo", b === botao);
        }
        renderizarLista();
    });
}

btnTema.addEventListener("click", () => {
    const novoTema = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = novoTema;
    localStorage.setItem("tema", novoTema);
});

// 7. INICIALIZAÇÃO
inicializarTema();
exibirDataAtual();
carregarTarefas();
