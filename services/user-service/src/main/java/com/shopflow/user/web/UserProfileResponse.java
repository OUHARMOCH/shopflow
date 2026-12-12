package com.shopflow.user.web;

import com.shopflow.user.domain.UserProfile;

public record UserProfileResponse(String id, String email, String firstName, String lastName, String phone) {

    public static UserProfileResponse from(UserProfile p) {
        return new UserProfileResponse(p.getId(), p.getEmail(), p.getFirstName(), p.getLastName(), p.getPhone());
    }
}
