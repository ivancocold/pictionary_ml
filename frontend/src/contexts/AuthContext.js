import React, {createContext, useContext, useState, useEffect} from 'react';

const AuthContext = createContext();

let _authTokens = null;

export function AuthProvider({children}) {
    const [authTokens, setAuthTokensState] = useState(() => {
        const stored = localStorage.getItem('authTokens');
        _authTokens = stored ? JSON.parse(stored) : null;
        return _authTokens;
    });

    useEffect(() => {
        _authTokens = authTokens;
        if (authTokens) {
            localStorage.setItem('authTokens', JSON.stringify(authTokens));
        } else {
            localStorage.removeItem('authTokens');
        }
    }, [authTokens]);

    const login = (tokens) => {
        setAuthTokensState({
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token,
        });
    };

    const logout = () => {
        setAuthTokensState(null);
        localStorage.removeItem('authTokens');
        sessionStorage.removeItem('authTokens');
    };

    // Static helpers for services
    // Always get the latest tokens
    // (not a hook, so can be used outside React tree)
    // These are imported in Api.js
    // (not exported by default to avoid accidental misuse)
    // eslint-disable-next-line
    AuthProvider.getAuthTokens = () => _authTokens;
    AuthProvider.setAuthTokens = (tokens) => {
        _authTokens = tokens;
        if (tokens) {
            localStorage.setItem('authTokens', JSON.stringify(tokens));
        } else {
            localStorage.removeItem('authTokens');
        }
    };
    AuthProvider.clearAuthTokens = () => {
        _authTokens = null;
        localStorage.removeItem('authTokens');
    };

    return (
        <AuthContext.Provider value={{authTokens, login, logout}}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}

// Static helpers for services
export function getAuthTokens() {
    return AuthProvider.getAuthTokens();
}
export function setAuthTokens(tokens) {
    AuthProvider.setAuthTokens(tokens);
}
export function clearAuthTokens() {
    AuthProvider.clearAuthTokens();
}
