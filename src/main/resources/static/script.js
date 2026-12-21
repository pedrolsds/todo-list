const API_URL = "/tarefas";

const form = document.getElementById("form-tarefa");
const input = document.getElementById("input-tarefa");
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
const ICONE_LIXEIRA = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg>`;
const ICONE_VAZIO = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 12l2 2 4-4"/></svg>`;

// Estado local da interface (sem precisar consultar o Java ao trocar filtro)
let todasTarefas = [];
let filtroAtual = "todas";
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

async function adicionarTarefa(descricao) {
    try {
        const resposta = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ descricao })
        });

        if (!resposta.ok) {
            throw new Error(`Erro ao adicionar tarefa: ${resposta.status}`);
        }

        await carregarTarefas();
    } catch (erro) {
        console.error(erro);
        mostrarAviso("Erro ao adicionar tarefa.", true);
    }
}

async function concluirTarefa(id) {
    try {
        const resposta = await fetch(`${API_URL}/${id}/concluir`, {
            method: "PUT"
        });

        if (!resposta.ok) {
            throw new Error(`Erro ao concluir tarefa: ${resposta.status}`);
        }

        await carregarTarefas();
    } catch (erro) {
        console.error(erro);
        mostrarAviso("Erro ao concluir tarefa.", true);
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

        await carregarTarefas();
    } catch (erro) {
        console.error(erro);
        mostrarAviso("Erro ao remover tarefa.", true);
    }
}

// 2. ATUALIZAÇÃO DE CONTADORES, PROGRESSO E FILTROS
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

// 3. RENDERIZAÇÃO DA LISTA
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
        const item = document.createElement("li");
        item.classList.add("tarefa-item");
        if (tarefa.concluida) {
            item.classList.add("concluida");
        }

        const btnCheck = document.createElement("button");
        btnCheck.type = "button";
        btnCheck.classList.add("btn-check");
        btnCheck.innerHTML = ICONE_CHECK;
        btnCheck.disabled = tarefa.concluida;
        btnCheck.title = tarefa.concluida ? "Tarefa concluída" : "Marcar como concluída";
        btnCheck.setAttribute("aria-label", btnCheck.title);
        btnCheck.addEventListener("click", () => concluirTarefa(tarefa.id));

        const texto = document.createElement("span");
        texto.classList.add("tarefa-texto");
        texto.textContent = tarefa.descricao;

        const btnRemover = document.createElement("button");
        btnRemover.type = "button";
        btnRemover.classList.add("btn-remover");
        btnRemover.innerHTML = ICONE_LIXEIRA;
        btnRemover.title = "Remover tarefa";
        btnRemover.setAttribute("aria-label", "Remover tarefa");
        btnRemover.addEventListener("click", () => removerTarefa(tarefa.id));

        item.appendChild(btnCheck);
        item.appendChild(texto);
        item.appendChild(btnRemover);

        lista.appendChild(item);
    }
}

// 4. UTILITÁRIOS DE INTERFACE (AVISOS, DATA E TEMA)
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

// 5. EVENTOS
form.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const descricao = input.value.trim();
    if (descricao === "") {
        return;
    }

    btnAdicionar.disabled = true;
    try {
        await adicionarTarefa(descricao);
        input.value = "";
        input.focus();
    } finally {
        btnAdicionar.disabled = false;
    }
});

for (const botao of botoesFiltro) {
    botao.addEventListener("click", () => {
        filtroAtual = botao.dataset.filtro;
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

// 6. INICIALIZAÇÃO
inicializarTema();
exibirDataAtual();
carregarTarefas();
