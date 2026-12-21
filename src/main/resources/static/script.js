// Endereço base da API no mesmo servidor do Spring Boot
const API_URL = "/tarefas";

// Referências aos elementos fixos do index.html
const form = document.getElementById("form-tarefa");
const input = document.getElementById("input-tarefa");
const lista = document.getElementById("lista-tarefas");

// 1. BUSCAR TAREFAS (GET /tarefas)
async function carregarTarefas() {
    try {
        const resposta = await fetch(API_URL);

        if (!resposta.ok) {
            throw new Error(`Erro ao carregar tarefas: ${resposta.status}`);
        }

        const tarefas = await resposta.json();
        renderizarLista(tarefas);
    } catch (erro) {
        console.error(erro);
        lista.innerHTML = "";
        const itemErro = document.createElement("li");
        itemErro.classList.add("vazio");
        itemErro.textContent = "Não foi possível carregar as tarefas.";
        lista.appendChild(itemErro);
    }
}

// 2. DESENHAR A LISTA NA TELA (manipulação do HTML/DOM)
function renderizarLista(tarefas) {
    lista.innerHTML = "";

    if (tarefas.length === 0) {
        const itemVazio = document.createElement("li");
        itemVazio.classList.add("vazio");
        itemVazio.textContent = "Nenhuma tarefa cadastrada ainda.";
        lista.appendChild(itemVazio);
        return;
    }

    for (const tarefa of tarefas) {
        const item = document.createElement("li");
        item.classList.add("tarefa-item");
        if (tarefa.concluida) {
            item.classList.add("concluida");
        }

        const texto = document.createElement("span");
        texto.classList.add("tarefa-texto");
        texto.textContent = tarefa.descricao;

        const acoes = document.createElement("div");
        acoes.classList.add("acoes");

        const btnConcluir = document.createElement("button");
        btnConcluir.type = "button";
        btnConcluir.classList.add("btn-concluir");
        btnConcluir.textContent = tarefa.concluida ? "Concluída" : "Concluir";
        btnConcluir.disabled = tarefa.concluida;
        btnConcluir.addEventListener("click", () => concluirTarefa(tarefa.id));

        const btnRemover = document.createElement("button");
        btnRemover.type = "button";
        btnRemover.classList.add("btn-remover");
        btnRemover.textContent = "Remover";
        btnRemover.addEventListener("click", () => removerTarefa(tarefa.id));

        acoes.appendChild(btnConcluir);
        acoes.appendChild(btnRemover);

        item.appendChild(texto);
        item.appendChild(acoes);

        lista.appendChild(item);
    }
}

// 3. ADICIONAR TAREFA (POST /tarefas)
async function adicionarTarefa(descricao) {
    try {
        const resposta = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ descricao: descricao })
        });

        if (!resposta.ok) {
            throw new Error(`Erro ao adicionar tarefa: ${resposta.status}`);
        }

        await carregarTarefas();
    } catch (erro) {
        console.error(erro);
    }
}

// 4. CONCLUIR TAREFA (PUT /tarefas/{id}/concluir)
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
    }
}

// 5. REMOVER TAREFA (DELETE /tarefas/{id})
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
    }
}

// 6. EVENTO DE ENVIO DO FORMULÁRIO
form.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const descricao = input.value.trim();
    if (descricao === "") {
        return;
    }

    await adicionarTarefa(descricao);
    input.value = "";
    input.focus();
});

// 7. PRIMEIRA EXECUÇÃO AO ABRIR A PÁGINA
carregarTarefas();
