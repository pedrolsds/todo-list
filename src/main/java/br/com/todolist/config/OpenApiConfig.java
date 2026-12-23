package br.com.todolist.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI todoListOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Todo-List API")
                        .description("API REST para gerenciamento de tarefas e categorias com Spring Boot e PostgreSQL.")
                        .version("1.0"));
    }
}
