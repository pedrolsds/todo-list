# Todo-List em Java

Aplicação web de gerenciamento de tarefas desenvolvida em Java 21 com Spring Boot 3.5, Spring Data JPA, PostgreSQL, Flyway, Swagger/OpenAPI e Docker, com organização em camadas e interface em HTML, CSS e JavaScript.

## Funcionalidades

- [x] Adicionar, listar, editar inline e remover tarefas
- [x] Marcar e desmarcar tarefas como concluídas
- [x] Definir data de vencimento, prioridade (`BAIXA`, `MEDIA`, `ALTA`) e horários opcionais
- [x] Gerenciar categorias com validação de nome duplicado (`409 Conflict`)
- [x] Buscar tarefas por texto e filtrar por status, prioridade e categoria (e por data via API)
- [x] Barra de progresso, destaque para tarefas atrasadas/de hoje e tema claro/escuro
- [x] Validação de entrada (`@Valid`), DTOs (`record`) e tratamento global de erros
- [x] Versionamento do banco de dados com Flyway
- [x] Documentação interativa da API com Swagger/OpenAPI
- [x] Testes unitários (JUnit 5 e Mockito) e CI com GitHub Actions
- [x] Execução completa via Docker Compose (aplicação e banco de dados)

## Tecnologias

- Java 21 e Spring Boot 3.5
- Spring Web, Spring Data JPA e Bean Validation
- PostgreSQL 16 e Flyway
- springdoc-openapi (Swagger UI)
- JUnit 5, Mockito e GitHub Actions
- Docker e Docker Compose
- HTML, CSS e JavaScript

## Estrutura do Projeto

```text
├── .github/workflows/
│   └── ci.yml                # Execução automática de mvn -B test
├── src/
│   ├── main/
│   │   ├── java/br/com/todolist/
│   │   │   ├── config/       # Configuração do Swagger/OpenAPI
│   │   │   ├── controller/   # Endpoints REST (Tarefas e Categorias)
│   │   │   ├── dto/          # Contratos de entrada, saída e erro (records)
│   │   │   ├── exception/    # Exceções de negócio e GlobalExceptionHandler
│   │   │   ├── model/        # Entidades JPA e enum Prioridade
│   │   │   ├── repository/   # Repositórios JPA e TarefaSpecification
│   │   │   ├── service/      # Regras de negócio
│   │   │   └── Main.java     # Ponto de entrada do Spring Boot
│   │   └── resources/
│   │       ├── db/migration/ # Migrations SQL do Flyway (V1, V2)
│   │       ├── static/       # Interface web (index.html, style.css, script.js)
│   │       └── application.properties
│   └── test/java/br/com/todolist/
│       └── service/          # Testes unitários dos serviços
├── .dockerignore
├── .env.example              # Modelo das variáveis de ambiente
├── Dockerfile                # Build multi-stage (Maven/JDK 21 -> JRE 21)
├── docker-compose.yml        # Orquestração da aplicação e do PostgreSQL
└── pom.xml
```

## Como Executar

### Opção 1: Docker Compose (recomendado)

Não exige Java nem Maven instalados localmente.

1. Copie `.env.example` para `.env` na raiz do projeto e defina os valores (por exemplo, `POSTGRES_PASSWORD`).
2. Suba a aplicação e o banco de dados:
   ```bash
   docker compose up -d --build
   ```
3. Acesse:
   - Aplicação: `http://localhost:8080`
   - Swagger UI: `http://localhost:8080/swagger-ui.html`
   - OpenAPI JSON: `http://localhost:8080/v3/api-docs`

> Caso a porta `8080` já esteja em uso, defina `APP_PORT=8081` no `.env`. Para encerrar os containers mantendo os dados salvos, use `docker compose down` (evite `-v` se não quiser apagar o volume do banco).

### Opção 2: Execução local (VS Code / Maven)

1. Copie `.env.example` para `.env`.
2. Suba apenas o PostgreSQL:
   ```bash
   docker compose up -d postgres
   ```
   *(Se o container `app` estiver ativo, pare-o antes com `docker compose stop app`.)*
3. Execute `src/main/java/br/com/todolist/Main.java` ou rode `mvn spring-boot:run`.

## Principais Endpoints

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/tarefas` | Lista tarefas com filtros opcionais (`concluida`, `prioridade`, `categoriaId`, `dataVencimento`, `busca`) |
| `POST` | `/tarefas` | Cria uma nova tarefa (`201 Created`) |
| `PUT` | `/tarefas/{id}` | Atualiza os dados de uma tarefa (`200 OK`) |
| `PUT` | `/tarefas/{id}/alternar` | Alterna entre concluída e pendente (`200 OK`) |
| `DELETE` | `/tarefas/{id}` | Remove uma tarefa (`204 No Content`) |
| `GET` | `/categorias` | Lista categorias em ordem alfabética (`200 OK`) |
| `POST` | `/categorias` | Cria uma categoria (`201 Created` ou `409 Conflict` se duplicada) |
| `DELETE` | `/categorias/{id}` | Remove uma categoria (`204 No Content`) |

## Testes

Execute os testes unitários sem precisar subir o banco de dados:

```bash
mvn test
```
