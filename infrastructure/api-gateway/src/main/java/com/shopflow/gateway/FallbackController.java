package com.shopflow.gateway;

import java.net.URI;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

/** Réponse de repli quand le disjoncteur (Resilience4j) d'un service est ouvert. */
@RestController
public class FallbackController {

    @RequestMapping("/fallback/{service}")
    Mono<ResponseEntity<ProblemDetail>> fallback(@PathVariable String service) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.SERVICE_UNAVAILABLE,
                "Le service « " + service + " » ne répond pas pour le moment. Réessayez dans quelques secondes.");
        problem.setTitle("Service momentanément indisponible");
        problem.setType(URI.create("about:blank"));
        return Mono.just(ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(problem));
    }
}
