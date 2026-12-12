package com.shopflow.order.client;

import com.shopflow.common.web.BusinessRuleException;
import com.shopflow.common.web.ServiceUnavailableException;
import feign.FeignException;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

/** Traduit les échecs d'appel au catalogue en erreurs claires pour le client. */
@Component
public class CatalogClientFallback implements FallbackFactory<CatalogClient> {

    @Override
    public CatalogClient create(Throwable cause) {
        return id -> {
            if (cause instanceof FeignException.NotFound) {
                throw new BusinessRuleException("Un des produits de votre panier n'est plus vendu.");
            }
            throw new ServiceUnavailableException("Le catalogue ne répond pas, impossible de vérifier les prix.", cause);
        };
    }
}
