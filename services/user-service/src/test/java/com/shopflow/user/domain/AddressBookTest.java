package com.shopflow.user.domain;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class AddressBookTest {

    @Test
    void uneSeuleAdresseParDefaut() {
        Address maison = new Address("u1");
        Address travail = new Address("u1");
        maison.setDefault(true);
        AddressBook.makeDefault(travail, List.of(maison, travail));
        assertThat(maison.isDefault()).isFalse();
        assertThat(travail.isDefault()).isTrue();
    }

    @Test
    void apresSuppressionUneAutreAdresseDevientParDefaut() {
        List<Address> restantes = new ArrayList<>(List.of(new Address("u1"), new Address("u1")));
        AddressBook.ensureOneDefault(restantes);
        assertThat(restantes.get(0).isDefault()).isTrue();
        assertThat(restantes.get(1).isDefault()).isFalse();
    }
}
