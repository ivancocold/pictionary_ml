import React from 'react';
import ReactModal from 'react-modal';
import styles from './Modal.module.css';

export default function PasswordChangeModal({isOpen, onRequestClose, message, success}) {
    return (
        <ReactModal
            isOpen={isOpen}
            onRequestClose={onRequestClose}
            className={styles.modal}
            overlayClassName={styles.overlay}
            ariaHideApp={false}
        >
            <h3 className={success ? styles.title : styles.errorTitle}>
                {success ? 'Success' : 'Error'}
            </h3>
            <p className={styles.infoText}>{message}</p>
            <button className={styles.startBtn} onClick={onRequestClose}>
                OK
            </button>
        </ReactModal>
    );
}
