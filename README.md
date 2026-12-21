# Todo-List em Java

Aplicação web de gerenciamento de tarefas desenvolvida em Java com Spring Boot, organização em camadas, boas práticas de versionamento e interface em HTML, CSS e JavaScript.

## Funcionalidades

- [x] Adicionar novas tarefas
- [x] Listar todas as tarefas
- [x] Marcar tarefas como concluídas
- [x] Remover tarefas
- [x] API REST integrada à interface web

## Estrutura do Projeto

```text
src/main/
├── java/br/com/todolist/
│   ├── controller/       # Endpoints REST (TarefaController)
│   ├── model/            # Modelos e entidades (Tarefa)
│   ├── repository/       # Armazenamento em memória (TarefaRepository)
│   ├── service/          # Regras de negócio (TarefaService)
│   └── Main.java         # Ponto de entrada do Spring Boot
└── resources/static/
    ├── index.html        # Estrutura da interface
    ├── style.css         # Estilização
    └── script.js         # Integração com a API via fetch
```
