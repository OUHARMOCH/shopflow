package com.shopflow.user.service;

import com.shopflow.common.security.CurrentUser;
import com.shopflow.common.web.NotFoundException;
import com.shopflow.user.domain.Address;
import com.shopflow.user.domain.AddressBook;
import com.shopflow.user.domain.UserProfile;
import com.shopflow.user.repository.AddressRepository;
import com.shopflow.user.repository.UserProfileRepository;
import com.shopflow.user.web.AddressRequest;
import com.shopflow.user.web.AddressResponse;
import com.shopflow.user.web.UpdateProfileRequest;
import com.shopflow.user.web.UserProfileResponse;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class UserAccountService {

    private final UserProfileRepository profiles;
    private final AddressRepository addresses;

    public UserAccountService(UserProfileRepository profiles, AddressRepository addresses) {
        this.profiles = profiles;
        this.addresses = addresses;
    }

    /** Le profil est créé à la première visite, à partir des informations du jeton Keycloak. */
    public UserProfileResponse me(CurrentUser user) {
        return UserProfileResponse.from(profileOf(user));
    }

    public UserProfileResponse update(CurrentUser user, UpdateProfileRequest request) {
        UserProfile profile = profileOf(user);
        String phone = request.phone() == null || request.phone().isBlank() ? null : request.phone().trim();
        profile.update(request.firstName().trim(), request.lastName().trim(), phone);
        return UserProfileResponse.from(profile);
    }

    @Transactional(readOnly = true)
    public List<AddressResponse> addresses(CurrentUser user) {
        return addresses.findByUserIdOrderByDefaultAddressDescLabelAsc(user.id()).stream().map(AddressResponse::from).toList();
    }

    public AddressResponse create(CurrentUser user, AddressRequest request) {
        profileOf(user); // la clé étrangère addresses.user_id exige que le profil existe
        List<Address> existing = addresses.findByUserIdOrderByDefaultAddressDescLabelAsc(user.id());
        Address address = new Address(user.id());
        fill(address, request);
        addresses.save(address);
        List<Address> all = new ArrayList<>(existing);
        all.add(address);
        if (request.isDefault() || existing.isEmpty()) {
            AddressBook.makeDefault(address, all);
        }
        return AddressResponse.from(address);
    }

    public AddressResponse update(CurrentUser user, UUID id, AddressRequest request) {
        Address address = owned(user, id);
        fill(address, request);
        if (request.isDefault()) {
            AddressBook.makeDefault(address, addresses.findByUserIdOrderByDefaultAddressDescLabelAsc(user.id()));
        }
        return AddressResponse.from(address);
    }

    public void delete(CurrentUser user, UUID id) {
        addresses.delete(owned(user, id));
        addresses.flush();
        AddressBook.ensureOneDefault(addresses.findByUserIdOrderByDefaultAddressDescLabelAsc(user.id()));
    }

    private UserProfile profileOf(CurrentUser user) {
        UserProfile profile = profiles.findById(user.id())
                .orElseGet(() -> profiles.save(new UserProfile(user.id(), emailOf(user), user.firstName(), user.lastName())));
        profile.syncEmail(user.email());
        return profile;
    }

    private static String emailOf(CurrentUser user) {
        return user.email() == null || user.email().isBlank() ? user.id() + "@keycloak.local" : user.email();
    }

    private Address owned(CurrentUser user, UUID id) {
        return addresses.findById(id)
                .filter(a -> a.belongsTo(user.id()))
                .orElseThrow(() -> new NotFoundException("Adresse introuvable."));
    }

    private static void fill(Address address, AddressRequest r) {
        address.update(r.label().trim(), r.fullName().trim(), r.phone().trim(), r.street().trim(), r.city().trim(), r.postalCode().trim());
    }
}
