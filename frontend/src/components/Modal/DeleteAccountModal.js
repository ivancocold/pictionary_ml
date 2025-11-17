import React, {useState} from 'react';
import ReactModal from 'react-modal';
import styles from './Modal.module.css';

export default function DeleteAccountModal({
    isOpen,
    onRequestClose,
    onConfirmDelete,
    loading,
    error,
    success,
    message
}) {
    const [password, setPassword] = useState('');

    // Reset the password field on open/close
    React.useEffect(() => {
        if (!isOpen) setPassword('');
    }, [isOpen]);

    return (
        <ReactModal
            isOpen={isOpen}
            onRequestClose={onRequestClose}
            className={styles.modal}
            overlayClassName={styles.overlay}
            ariaHideApp={false}
        >
            {success ? (
                <>
                    <h3 className={styles.title}>Account Deleted</h3>
                    <p className={styles.infoText}>{message}</p>
                    <button className={styles.startBtn} onClick={onRequestClose}>
                        OK
                    </button>
                </>
            ) : (
                <>
                    <h3 className={styles.errorTitle}>Delete Account</h3>
                    <p className={styles.infoText}>
                        Please enter your password to confirm account deletion.
                    </p>
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        className={styles.inputFieldUnderline}
                        disabled={loading}
                    />
                    {error && <div className={styles.errorText}>{error}</div>}
                    <div className={styles.buttonRowSmall}>
                        <button
                            className={styles.dangerButton}
                            onClick={() => onConfirmDelete(password)}
                            disabled={loading || !password}
                        >
                            {loading ? 'Deleting...' : 'Delete'}
                        </button>
                        <button
                            className={styles.primaryButton}
                            onClick={onRequestClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                    </div>
                </>
            )}
        </ReactModal>
    );
}
