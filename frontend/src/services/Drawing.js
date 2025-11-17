import {apiFetch} from './Api';

// Service to get the user's drawings
export async function getUserDrawings(token) {
    const data = await apiFetch('/drawings/my-drawings', {
        method: 'GET',
        token,
    });
    return data.drawings;
}

// Service to delete a drawing by its ID
export async function deleteDrawing(drawingId, token) {
    await apiFetch(`/drawings/delete/${encodeURIComponent(drawingId)}`, {
        method: 'DELETE',
        token,
    });
}

