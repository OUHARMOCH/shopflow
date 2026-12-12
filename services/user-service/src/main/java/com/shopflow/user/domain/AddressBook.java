package com.shopflow.user.domain;

import java.util.List;

/** Règle du carnet d'adresses : exactement une adresse par défaut dès qu'il y en a au moins une. */
public final class AddressBook {

    private AddressBook() {
    }

    public static void makeDefault(Address chosen, List<Address> all) {
        all.forEach(a -> a.setDefault(a == chosen));
    }

    public static void ensureOneDefault(List<Address> remaining) {
        if (!remaining.isEmpty() && remaining.stream().noneMatch(Address::isDefault)) {
            remaining.get(0).setDefault(true);
        }
    }
}
