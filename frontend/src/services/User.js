import {apiFetch} from './Api';

export async function changePassword(oldPassword, newPassword, token) {
    return await apiFetch('/user/change-password', {
        method: 'PUT',
        body: {
            old_password: oldPassword,
            new_password: newPassword,
        },
        token,
    });
}

// New service to get user info
export async function getUserInfo(token) {
    return await apiFetch('/user/me', {
        method: 'GET',
        token,
    });
}

// Service to delete the user account
export async function deleteAccount(password, token) {
    return await apiFetch('/user/delete', {
        method: 'DELETE',
        body: { password },
        token,
    });
}

