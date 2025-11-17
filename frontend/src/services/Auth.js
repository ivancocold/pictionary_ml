import {apiFetch} from './Api';

export async function login(email, password) {
    return await apiFetch('/auth/login', {
        method: 'POST',
        body: {email, password},
    });
}

export async function register(username, email, password) {
    return await apiFetch('/auth/register', {
        method: 'POST',
        body: {username, email, password},
    });
}

export async function refreshToken(refresh_token) {
    return await apiFetch('/auth/refresh', {
        method: 'POST',
        body: {refresh_token},
    });
}
