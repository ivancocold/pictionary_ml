import React, {useEffect} from 'react';
import ReactModal from 'react-modal';
import styles from './Modal.module.css';
import {getWord} from '../../services/Game';
import {useAuth} from "../../contexts/AuthContext";

export default function DrawModal({
                                      isOpen,
                                      onRequestClose,
                                      onStart,
                                      objectName,
                                      setObjectName
                                  }) {
    const {authTokens} = useAuth();
    useEffect(() => {
        async function fetchWord() {
            try {
                const token = authTokens?.access_token;
                const data = await getWord(token);
                if (data.word && setObjectName) setObjectName(data.word);
            } catch (e) {
                alert("❌ Failed to fetch word");
            }
        }

        if (isOpen) fetchWord();
    }, [isOpen, setObjectName]);

    return (
        <ReactModal
            isOpen={isOpen}
            onRequestClose={onRequestClose}
            className={styles.modal}
            overlayClassName={styles.overlay}
        >
            <h3 className={styles.title}>
                Draw a
                {["a", "e", "i", "o", "u"].includes(objectName?.[0]?.toLowerCase()) ? "n" : ""}
            </h3>
            <p className={styles.object}>{objectName}</p>

            <button
                className={styles.startBtn}
                onClick={() => {
                    onRequestClose();
                    onStart();
                }}
            >
                GO
            </button>
        </ReactModal>
    );
}
