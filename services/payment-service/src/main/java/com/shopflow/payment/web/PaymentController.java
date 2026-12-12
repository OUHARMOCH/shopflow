package com.shopflow.payment.web;

import com.shopflow.common.security.CurrentUser;
import com.shopflow.payment.service.PaymentService;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/payments")
@Tag(name = "Paiements")
public class PaymentController {

    private final PaymentService payments;

    public PaymentController(PaymentService payments) {
        this.payments = payments;
    }

    @GetMapping("/orders/{orderId}")
    public PaymentResponse forOrder(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID orderId) {
        return payments.forOrder(orderId, CurrentUser.from(jwt));
    }
}
