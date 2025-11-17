import {refreshToken} from './Auth';
import {getAuthTokens, setAuthTokens, clearAuthTokens} from '../contexts/AuthContext';

const API_BASE = process.env.REACT_APP_FAST_API_URL || '/api';

let refreshingPromise = null;

export async function apiFetch(
    path,
    {method = 'GET', body = null, token = null, headers = {}, _isRetry = false} = {}
) {
    // Always get latest tokens from AuthContext helper
    let tokens = token
        ? {access_token: token, refresh_token: getAuthTokens()?.refresh_token}
        : getAuthTokens();

    const config = {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...headers,
        },
    };

    if (tokens?.access_token) {
        config.headers['Authorization'] = `Bearer ${tokens.access_token}`;
    }

    if (body) {
        config.body = JSON.stringify(body);
    }

    let response = await fetch(`${API_BASE}${path}`, config);

    const contentType = response.headers.get('content-type');
    const isJson = contentType && contentType.includes('application/json');

    // If 401, try to refresh the access token (only one refresh at a time)
    if (
        response.status === 401 &&
        tokens?.refresh_token &&
        !_isRetry &&
        !path.includes('/auth/refresh')
    ) {
        try {
            if (!refreshingPromise) {
                refreshingPromise = refreshToken(tokens.refresh_token)
                    .then(refreshed => {
                        const newTokens = {
                            ...refreshed,
                            refresh_token: tokens.refresh_token,
                        };
                        setAuthTokens(newTokens);
                        return newTokens;
                    })
                    .catch(e => {
                        clearAuthTokens();
                        throw new Error('Session expired. Please log in again.');
                    })
                    .finally(() => {
                        refreshingPromise = null;
                    });
            }
            const newTokens = await refreshingPromise;
            config.headers['Authorization'] = `Bearer ${newTokens.access_token}`;
            response = await fetch(`${API_BASE}${path}`, {...config, _isRetry: true});
            if (response.status === 401) {
                clearAuthTokens();
                throw new Error('Session expired. Please log in again.');
            }
        } catch (e) {
            clearAuthTokens();
            throw new Error('Session expired. Please log in again.');
        }
    }

    if (!response.ok) {
        const error = isJson ? await response.json() : await response.text();
        throw new Error(error.message || error.detail || response.statusText);
    }

    return isJson ? await response.json() : await response.text();
}
