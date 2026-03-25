package com.locationguider.backend.config;

import io.netty.channel.ChannelOption;
import io.netty.handler.timeout.ReadTimeoutHandler;
import io.netty.handler.timeout.WriteTimeoutHandler;
import java.time.Duration;
import java.util.concurrent.TimeUnit;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.netty.http.client.HttpClient;

@Configuration
public class WebClientConfig {

    @Bean
    public WebClient openRouteWebClient(LocationGuiderProperties properties, WebClient.Builder builder) {
        return builder
            .baseUrl(properties.getOpenRouteService().getBaseUrl())
            .defaultHeader(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE)
            .clientConnector(new ReactorClientHttpConnector(httpClient()))
            .build();
    }

    @Bean
    public WebClient overpassWebClient(LocationGuiderProperties properties, WebClient.Builder builder) {
        return builder
            .baseUrl(properties.getOverpass().getBaseUrl())
            .defaultHeader(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE)
            .defaultHeader(HttpHeaders.USER_AGENT, "LocationGuider-Backend/1.0")
            .clientConnector(new ReactorClientHttpConnector(httpClient()))
            .build();
    }

    private HttpClient httpClient() {
        return HttpClient.create()
            .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 10000)
            .responseTimeout(Duration.ofSeconds(20))
            .doOnConnected(connection -> connection
                .addHandlerLast(new ReadTimeoutHandler(20, TimeUnit.SECONDS))
                .addHandlerLast(new WriteTimeoutHandler(20, TimeUnit.SECONDS)));
    }
}
