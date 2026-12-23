const API_TAREFAS = "/tarefas";
const API_CATEGORIAS = "/categorias";

const form = document.getElementById("form-tarefa");
const input = document.getElementById("input-tarefa");
const inputData = document.getElementById("input-data");
const inputPrioridade = document.getElementById("input-prioridade");
const inputCategoria = document.getElementById("input-categoria");
const inputInicio = document.getElementById("input-inicio");
const inputFim = document.getElementById("input-fim");
const btnAdicionar = document.getElementById("btn-adicionar");

const formCategoria = document.getElementById("form-categoria");
const inputNovaCategoria = document.getElementById("input-nova-categoria");
const listaCategorias = document.getElementById("lista-categorias");

const inputBusca = document.getElementById("input-busca");
const filtroPrioridade = document.getElementById("filtro-prioridade");
const filtroCategoria = document.getElementById("filtro-categoria");
const btnLimparFiltros = document.getElementById("btn-limpar-filtros");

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
const ICONE_CALENDARIO = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`;
const ICONE_VAZIO = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 12l2 2 4-4"/></svg>`;

const ROTULOS_PRIORIDADE = {
    ALTA: "Alta",
    MEDIA: "Média",
    BAIXA: "Baixa"
};

let todasTarefas = [];
let categorias = [];
let filtroAtual = "todas";
let tarefaEditandoId = null;
let timerAviso;
let timerBusca;

// 1. COMUNICAÇÃO COM A API JAVA
async function lerMensagemErro(resposta, mensagemPadrao) {
    try {
        const erro = await resposta.json();
        return erro.mensagem || mensagemPadrao;
    } catch {
        return mensagemPadrao;
    }
}

function montarUrlTarefas() {
    const params = new URLSearchParams();
    const busca = inputBusca.value.trim();
    const prioridade = filtroPrioridade.value;
    const categoriaId = filtroCategoria.value;

    if (busca) params.set("busca", busca);
    if (prioridade) params.set("prioridade", prioridade);
    if (categoriaId) params.set("categoriaId", categoriaId);

    const query = params.toString();
    return query ? `${API_TAREFAS}?${query}` : API_TAREFAS;
}

function temFiltrosApiAtivos() {
    return Boolean(inputBusca.value.trim() || filtroPrioridade.value || filtroCategoria.value);
}

async function carregarCategorias() {
    try {
        const resposta = await fetch(API_CATEGORIAS);
        if (!resposta.ok) {
            throw new Error(await lerMensagemErro(resposta, "Não foi possível carregar as categorias."));
        }

        categorias = await resposta.json();
        atualizarSelectsCategorias();
        renderizarListaCategorias();
    } catch (erro) {
        console.error(erro);
        mostrarAviso(erro.message || "Erro ao carregar categorias.", true);
    }
}

async function criarCategoria(nome) {
    try {
        const resposta = await fetch(API_CATEGORIAS, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ nome })
        });

        if (!resposta.ok) {
            mostrarAviso(await lerMensagemErro(resposta, "Erro ao criar categoria."), true);
            return false;
        }

        await carregarCategorias();
        mostrarAviso("Categoria criada.");
        return true;
    } catch (erro) {
        console.error(erro);
        mostrarAviso("Não foi possível conectar ao servidor.", true);
        return false;
    }
}

async function removerCategoria(id) {
    try {
        const resposta = await fetch(`${API_CATEGORIAS}/${id}`, {
            method: "DELETE"
        });

        if (!resposta.ok) {
            mostrarAviso(await lerMensagemErro(resposta, "Erro ao remover categoria."), true);
            return;
        }

        if (filtroCategoria.value === String(id)) {
            filtroCategoria.value = "";
        }

        await carregarCategorias();
        await carregarTarefas();
        mostrarAviso("Categoria removida.");
    } catch (erro) {
        console.error(erro);
        mostrarAviso("Não foi possível conectar ao servidor.", true);
    }
}

async function carregarTarefas() {
    btnLimparFiltros.hidden = !temFiltrosApiAtivos();

    try {
        const resposta = await fetch(montarUrlTarefas());
        if (!resposta.ok) {
            throw new Error(await lerMensagemErro(resposta, "Não foi possível carregar as tarefas."));
        }

        todasTarefas = await resposta.json();
        atualizarPainel();
        renderizarLista();
    } catch (erro) {
        console.error(erro);
        mostrarAviso(erro.message || "Não foi possível conectar ao servidor.", true);
        renderizarVazio("Não foi possível carregar as tarefas.");
    }
}

async function adicionarTarefa(dados) {
    try {
        const resposta = await fetch(API_TAREFAS, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                descricao: dados.descricao,
                dataVencimento: dados.dataVencimento || null,
                horaInicio: dados.horaInicio || null,
                horaFim: dados.horaFim || null,
                prioridade: dados.prioridade || "MEDIA",
                categoriaId: dados.categoriaId ? Number(dados.categoriaId) : null
            })
        });

        if (!resposta.ok) {
            mostrarAviso(await lerMensagemErro(resposta, "Erro ao adicionar tarefa."), true);
            return false;
        }

        await carregarTarefas();
        return true;
    } catch (erro) {
        console.error(erro);
        mostrarAviso("Não foi possível conectar ao servidor.", true);
        return false;
    }
}

async function alternarTarefa(id) {
    try {
        const resposta = await fetch(`${API_TAREFAS}/${id}/alternar`, {
            method: "PUT"
        });

        if (!resposta.ok) {
            mostrarAviso(await lerMensagemErro(resposta, "Erro ao atualizar tarefa."), true);
            return;
        }

        await carregarTarefas();
    } catch (erro) {
        console.error(erro);
        mostrarAviso("Não foi possível conectar ao servidor.", true);
    }
}

async function editarTarefa(id, dados) {
    try {
        const resposta = await fetch(`${API_TAREFAS}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                descricao: dados.descricao,
                dataVencimento: dados.dataVencimento || null,
                horaInicio: dados.horaInicio || null,
                horaFim: dados.horaFim || null,
                prioridade: dados.prioridade || "MEDIA",
                categoriaId: dados.categoriaId ? Number(dados.categoriaId) : null
            })
        });

        if (!resposta.ok) {
            mostrarAviso(await lerMensagemErro(resposta, "Erro ao editar tarefa."), true);
            return false;
        }

        tarefaEditandoId = null;
        await carregarTarefas();
        mostrarAviso("Tarefa atualizada.");
        return true;
    } catch (erro) {
        console.error(erro);
        mostrarAviso("Não foi possível conectar ao servidor.", true);
        return false;
    }
}

async function removerTarefa(id) {
    try {
        const resposta = await fetch(`${API_TAREFAS}/${id}`, {
            method: "DELETE"
        });

        if (!resposta.ok) {
            mostrarAviso(await lerMensagemErro(resposta, "Erro ao remover tarefa."), true);
            return;
        }

        if (tarefaEditandoId === id) {
            tarefaEditandoId = null;
        }

        await carregarTarefas();
    } catch (erro) {
        console.error(erro);
        mostrarAviso("Não foi possível conectar ao servidor.", true);
    }
}

// 2. FORMATAÇÃO E VALIDAÇÃO DE DATAS E HORÁRIOS
function obterDataLocalISO() {
    const agora = new Date();
    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    const dia = String(agora.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}

function obterHoraLocalHHMM() {
    const agora = new Date();
    const horas = String(agora.getHours()).padStart(2, "0");
    const minutos = String(agora.getMinutes()).padStart(2, "0");
    return `${horas}:${minutos}`;
}

function formatarDataBR(dataIso) {
    if (!dataIso) return "";
    const [ano, mes, dia] = String(dataIso).split("-");
    return `${dia}/${mes}/${ano}`;
}

function avaliarStatusData(tarefa) {
    if (!tarefa.dataVencimento) return null;

    const hojeIso = obterDataLocalISO();
    const dataFormatada = formatarDataBR(tarefa.dataVencimento);

    if (tarefa.concluida) {
        return { texto: dataFormatada, classe: "" };
    }

    if (tarefa.dataVencimento < hojeIso) {
        return { texto: `Atrasada · ${dataFormatada}`, classe: "atrasada" };
    }

    if (tarefa.dataVencimento === hojeIso) {
        const horaFim = formatarHora(tarefa.horaFim);
        if (horaFim && horaFim < obterHoraLocalHHMM()) {
            return { texto: "Atrasada · Hoje", classe: "atrasada" };
        }
        return { texto: "Hoje", classe: "hoje" };
    }

    return { texto: dataFormatada, classe: "" };
}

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

// 3. CATEGORIAS, CONTADORES E FILTROS
function preencherSelectCategoria(select, textoPadrao, valorSelecionado) {
    select.innerHTML = "";

    const opcaoPadrao = document.createElement("option");
    opcaoPadrao.value = "";
    opcaoPadrao.textContent = textoPadrao;
    select.appendChild(opcaoPadrao);

    for (const categoria of categorias) {
        const option = document.createElement("option");
        option.value = String(categoria.id);
        option.textContent = categoria.nome;
        select.appendChild(option);
    }

    const existe = categorias.some((c) => String(c.id) === String(valorSelecionado));
    select.value = existe ? String(valorSelecionado) : "";
}

function atualizarSelectsCategorias() {
    preencherSelectCategoria(inputCategoria, "Sem categoria", inputCategoria.value);
    preencherSelectCategoria(filtroCategoria, "Categoria: todas", filtroCategoria.value);
}

function renderizarListaCategorias() {
    listaCategorias.innerHTML = "";

    if (categorias.length === 0) {
        const vazio = document.createElement("li");
        vazio.classList.add("categorias-vazio");
        vazio.textContent = "Nenhuma categoria cadastrada.";
        listaCategorias.appendChild(vazio);
        return;
    }

    for (const categoria of categorias) {
        const li = document.createElement("li");
        li.classList.add("chip-categoria");

        const nome = document.createElement("span");
        nome.textContent = categoria.nome;

        const btnRemover = document.createElement("button");
        btnRemover.type = "button";
        btnRemover.classList.add("btn-remover-categoria");
        btnRemover.textContent = "×";
        btnRemover.title = `Remover categoria ${categoria.nome}`;
        btnRemover.setAttribute("aria-label", btnRemover.title);
        btnRemover.addEventListener("click", () => removerCategoria(categoria.id));

        li.appendChild(nome);
        li.appendChild(btnRemover);
        listaCategorias.appendChild(li);
    }
}

function atualizarPainel() {
    const total = todasTarefas.length;
    const concluidas = todasTarefas.filter((t) => t.concluida).length;
    const pendentes = total - concluidas;
    const porcentagem = total === 0 ? 0 : Math.round((concluidas / total) * 100);

    contTodas.textContent = total;
    contPendentes.textContent = pendentes;
    contConcluidas.textContent = concluidas;

    if (total === 0) {
        resumoTexto.textContent = temFiltrosApiAtivos()
            ? "Nenhum resultado para os filtros"
            : "Nenhuma tarefa ainda";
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

function criarSelectPrioridade(valorSelecionado) {
    const select = document.createElement("select");
    for (const [valor, rotulo] of Object.entries(ROTULOS_PRIORIDADE)) {
        const option = document.createElement("option");
        option.value = valor;
        option.textContent = rotulo;
        select.appendChild(option);
    }
    select.value = valorSelecionado || "MEDIA";
    return select;
}

function criarCampoInline(rotulo, elementoControle) {
    const label = document.createElement("label");
    label.classList.add("campo-inline");
    const span = document.createElement("span");
    span.textContent = rotulo;
    label.appendChild(span);
    label.appendChild(elementoControle);
    return label;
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

    const grade = document.createElement("div");
    grade.classList.add("edicao-grade");

    const inputEditData = document.createElement("input");
    inputEditData.type = "date";
    inputEditData.value = tarefa.dataVencimento || "";

    const selectEditPrioridade = criarSelectPrioridade(tarefa.prioridade);

    const selectEditCategoria = document.createElement("select");
    preencherSelectCategoria(
        selectEditCategoria,
        "Sem categoria",
        tarefa.categoria ? tarefa.categoria.id : ""
    );

    grade.appendChild(criarCampoInline("Data", inputEditData));
    grade.appendChild(criarCampoInline("Prioridade", selectEditPrioridade));
    grade.appendChild(criarCampoInline("Categoria", selectEditCategoria));

    const rodape = document.createElement("div");
    rodape.classList.add("edicao-rodape");

    const horarios = document.createElement("div");
    horarios.classList.add("edicao-horarios");

    const inputEditInicio = document.createElement("input");
    inputEditInicio.type = "time";
    inputEditInicio.value = formatarHora(tarefa.horaInicio);

    const inputEditFim = document.createElement("input");
    inputEditFim.type = "time";
    inputEditFim.value = formatarHora(tarefa.horaFim);

    horarios.appendChild(criarCampoInline("Início", inputEditInicio));
    horarios.appendChild(criarCampoInline("Término", inputEditFim));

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
    formEdicao.appendChild(grade);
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
            await editarTarefa(tarefa.id, {
                descricao: novaDescricao,
                dataVencimento: inputEditData.value || null,
                horaInicio: novoInicio,
                horaFim: novoFim,
                prioridade: selectEditPrioridade.value,
                categoriaId: selectEditCategoria.value || null
            });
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
        if (temFiltrosApiAtivos()) {
            renderizarVazio("Nenhuma tarefa encontrada para os filtros aplicados.");
            return;
        }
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

        const statusData = avaliarStatusData(tarefa);
        const item = document.createElement("li");
        item.classList.add("tarefa-item");
        if (tarefa.concluida) {
            item.classList.add("concluida");
        } else if (statusData && statusData.classe === "atrasada") {
            item.classList.add("atrasada");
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

        const meta = document.createElement("div");
        meta.classList.add("tarefa-meta");

        const prioridade = tarefa.prioridade || "MEDIA";
        const tagPrioridade = document.createElement("span");
        tagPrioridade.classList.add("tag", `tag-prioridade-${prioridade}`);
        tagPrioridade.textContent = ROTULOS_PRIORIDADE[prioridade] || prioridade;
        meta.appendChild(tagPrioridade);

        if (tarefa.categoria) {
            const tagCategoria = document.createElement("span");
            tagCategoria.classList.add("tag", "tag-categoria");
            tagCategoria.textContent = tarefa.categoria.nome;
            meta.appendChild(tagCategoria);
        }

        if (statusData) {
            const tagData = document.createElement("span");
            tagData.classList.add("tag", "tag-data");
            if (statusData.classe) {
                tagData.classList.add(statusData.classe);
            }
            tagData.innerHTML = ICONE_CALENDARIO;
            const textoData = document.createElement("span");
            textoData.textContent = statusData.texto;
            tagData.appendChild(textoData);
            meta.appendChild(tagData);
        }

        const horarioFormatado = formatarIntervaloHorario(tarefa.horaInicio, tarefa.horaFim);
        if (horarioFormatado) {
            const tagHorario = document.createElement("span");
            tagHorario.classList.add("tag", "tag-horario");
            tagHorario.innerHTML = ICONE_RELOGIO;
            const textoHorario = document.createElement("span");
            textoHorario.textContent = horarioFormatado;
            tagHorario.appendChild(textoHorario);
            meta.appendChild(tagHorario);
        }

        conteudo.appendChild(meta);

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

    if (!descricao) return;
    if (!validarHorarios(horaInicio, horaFim)) return;

    btnAdicionar.disabled = true;
    try {
        const salvou = await adicionarTarefa({
            descricao,
            dataVencimento: inputData.value || null,
            horaInicio,
            horaFim,
            prioridade: inputPrioridade.value,
            categoriaId: inputCategoria.value || null
        });

        if (salvou) {
            input.value = "";
            inputData.value = "";
            inputPrioridade.value = "MEDIA";
            inputCategoria.value = "";
            inputInicio.value = "";
            inputFim.value = "";
            input.focus();
        }
    } finally {
        btnAdicionar.disabled = false;
    }
});

formCategoria.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const nome = inputNovaCategoria.value.trim();
    if (!nome) return;

    const criou = await criarCategoria(nome);
    if (criou) {
        inputNovaCategoria.value = "";
        inputNovaCategoria.focus();
    }
});

inputBusca.addEventListener("input", () => {
    clearTimeout(timerBusca);
    timerBusca = setTimeout(() => {
        tarefaEditandoId = null;
        carregarTarefas();
    }, 250);
});

filtroPrioridade.addEventListener("change", () => {
    tarefaEditandoId = null;
    carregarTarefas();
});

filtroCategoria.addEventListener("change", () => {
    tarefaEditandoId = null;
    carregarTarefas();
});

btnLimparFiltros.addEventListener("click", () => {
    inputBusca.value = "";
    filtroPrioridade.value = "";
    filtroCategoria.value = "";
    tarefaEditandoId = null;
    carregarTarefas();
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
async function iniciar() {
    inicializarTema();
    exibirDataAtual();
    await carregarCategorias();
    await carregarTarefas();
}

iniciar();
