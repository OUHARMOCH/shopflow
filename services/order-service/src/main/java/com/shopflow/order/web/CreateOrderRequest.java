package com.shopflow.order.web;

import com.shopflow.order.domain.PaymentMethod;
import com.shopflow.order.domain.ShippingMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

/** Le client n'envoie que des identifiants et des quantités : les prix sont relus côté serveur. */
public record CreateOrderRequest(
        @NotEmpty(message = "Le panier est vide") @Size(max = 30) List<@Valid Item> items,
        @NotNull @Valid ShippingAddressDto shippingAddress,
        @NotNull ShippingMethod shippingMethod,
        @NotNull PaymentMethod paymentMethod) {

    public record Item(
            @NotNull UUID productId,
            @Min(1) @Max(value = 5, message = "5 exemplaires maximum par article") int quantity) {
    }
}
