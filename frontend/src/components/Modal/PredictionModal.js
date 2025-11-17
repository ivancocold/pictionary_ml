import React from 'react';
import ReactModal from 'react-modal';
import styles from './Modal.module.css';

export default function PredictionModal({isOpen, onRequestClose, predictionData}) {
    if (!predictionData) return null;
    const {prediction, top_k, word} = predictionData;

    // Determine the real word (word) and if the prediction is correct
    const isCorrect = word && prediction && word.toLowerCase() === prediction.toLowerCase();

    return (
        <ReactModal
            isOpen={isOpen}
            onRequestClose={onRequestClose}
            className={styles.modal}
            overlayClassName={styles.overlay}
        >
            <h3 className={styles.title}>AI Prediction</h3>
            <p className={styles.object}>{prediction}</p>
            <p style={{fontWeight: 'bold', margin: '0.5rem 0'}}>
                Expected word: <span style={{color: '#fff', textShadow: '0 1px 2px #000'}}>{word}</span>
            </p>
            <p style={{color: isCorrect ? '#4caf50' : '#e53935', fontWeight: 'bold', marginBottom: '1rem'}}>
                {isCorrect ? 'Congratulations! Your drawing was recognized.' : 'Sorry, that was not the correct object.'}
            </p>
            <ul style={{listStyle: 'none', padding: 0}}>
                {top_k && top_k.map(([label, score], idx) => (
                    <li key={label} style={{fontWeight: idx === 0 ? 'bold' : 'normal'}}>
                        {label} : {(score * 100).toFixed(1)}%
                    </li>
                ))}
            </ul>
            <button className={styles.startBtn} onClick={onRequestClose}>
                Close
            </button>
        </ReactModal>
    );
}