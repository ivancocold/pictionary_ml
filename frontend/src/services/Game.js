import {apiFetch} from './Api';

export async function getWord(token) {
    return await apiFetch('/game/word', {
        method: 'GET',
        token,
    });
}

export async function submitDrawing(payload, token) {
    return await apiFetch('/game/predict-drawing', {
        method: 'POST',
        body: payload,
        token,
    });
}
