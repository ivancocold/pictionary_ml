import {apiFetch} from './Api';

// Get accuracy by word for the model
export async function getWordAccuracies(token) {
    return await apiFetch('/predictions/word-accuracies', {
        method: 'GET',
        token,
    });
}

// Get the most challenging words for the model
export async function getTopChallengingWords(token) {
    return await apiFetch('/predictions/top-challenging-words', {
        method: 'GET',
        token,
    });
}

// Get global stats for the confusion matrix
export async function getGlobalGuessStats(token) {
    return await apiFetch('/predictions/global-guess-stats', {
        method: 'GET',
        token,
    });
}

// New service: accuracy over time for the confusionMatrix
export async function getConfusionMatrixOverTime(token) {
    return await apiFetch('/predictions/model-accuracy-over-time', {
        method: 'GET',
        token,
    });
}

