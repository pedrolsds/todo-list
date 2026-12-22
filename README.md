# Todo-List em Java

Aplicação web de gerenciamento de tarefas desenvolvida em Java com Spring Boot, Spring Data JPA, PostgreSQL e Docker, com organização em camadas e interface em HTML, CSS e JavaScript.

## Funcionalidades

- [x] Adicionar, listar, editar e remover tarefas
- [x] Marcar e desmarcar tarefas como concluídas
- [x] Definir horários opcionais de início e término
- [x] Persistência de dados em PostgreSQL com Spring Data JPA
- [x] Ambiente de banco de dados configurado com Docker Compose
- [x] API REST integrada à interface web

## Estrutura do Projeto

```text
├── src/main/
│   ├── java/br/com/todolist/
│   │   ├── controller/       # Endpoints REST (TarefaController)
│   │   ├── model/            # Entidade JPA (Tarefa)
│   │   ├── repository/       # Interface Spring Data JPA (TarefaRepository)
│   │   ├── service/          # Regras de negócio (TarefaService)
│   │   └── Main.java         # Ponto de entrada do Spring Boot
│   └── resources/
│       ├── static/           # Interface web (index.html, style.css, script.js)
│       └── application.properties
├── .env.example              # Modelo das variáveis de ambiente
├── docker-compose.yml        # Container do PostgreSQL
└── pom.xml                   # Dependências Maven
```

## Como Executar

1. Copie o arquivo `.env.example` para `.env` na raiz do projeto e defina os valores locais (ex.: `POSTGRES_PASSWORD`).
2. Com o Docker ativo, suba o banco de dados:
   ```bash
   docker compose up -d
   ```
3. Execute `src/main/java/br/com/todolist/Main.java` e acesse `http://localhost:8080`.