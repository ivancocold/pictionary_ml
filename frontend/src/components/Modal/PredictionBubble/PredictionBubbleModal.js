import React, {useMemo} from 'react';
import ReactModal from 'react-modal';
import styles from './PredictionBubbleModal.module.css';

// Phrases for different confidence levels
const phrasesByConfidence = [
    {
        min: 0.8,
        phrases: [
            "I'm sure it's",
            "Definitely",
            "It's clearly",
            "No doubt, that's",
            "I know this one:"
        ],
        questionProb: 0 // Never a question mark
    },
    {
        min: 0.5,
        phrases: [
            "I'm pretty sure it's",
            "Looks like",
            "I think it's",
            "Most likely",
            "It seems to be"
        ],
        questionProb: 0.3 // Sometimes a question mark
    },
    {
        min: 0.2,
        phrases: [
            "Maybe it's",
            "Could it be",
            "Is that",
            "I'm guessing",
            "It might be",
            "Possibly",
            "Hmm...",
            "Let me see...",
            "Could that be",
            "Is it",
            "I'm not sure, but maybe"
        ],
        questionProb: 0.7 // Often a question mark
    }
];

function getArticle(word) {
    if (!word) return "";
    return /^[aeiou]/i.test(word) ? "an" : "a";
}

function getPhraseAndQuestionProb(probability) {
    for (const group of phrasesByConfidence) {
        if (probability >= group.min) {
            const arr = group.phrases;
            return {
                phrase: arr[Math.floor(Math.random() * arr.length)],
                questionProb: group.questionProb
            };
        }
    }
    // fallback
    return {phrase: "Maybe it's", questionProb: 1};
}

function getRandomBool(prob = 0.5) {
    return Math.random() < prob;
}

export default function PredictionBubbleModal({prediction, probability}) {
    const {phrase, questionProb} = useMemo(() => getPhraseAndQuestionProb(probability), [prediction, probability]);
    const endMark = useMemo(() => getRandomBool(questionProb) ? "?" : "...", [prediction, probability, questionProb]);

    if (!prediction || probability == null) return null;

    return (
        <ReactModal
            isOpen={!!prediction}
            shouldCloseOnOverlayClick={false}
            shouldCloseOnEsc={false}
            className={styles.bubble}
            overlayClassName={styles.overlay}
            ariaHideApp={false}
        >
            <div className={styles.text}>
                {phrase} {getArticle(prediction)} <span className={styles.word}>{prediction}</span>{endMark}
            </div>
        </ReactModal>
    );
}
