import React, {useState, useEffect} from 'react';
import {useNavigate} from 'react-router-dom';
import NavBar from '../../components/NavBar/NavBar';
import styles from './ProfilePage.module.css';
import {FiTrash2} from 'react-icons/fi';
import {changePassword, getUserInfo, deleteAccount} from '../../services/User';
import {getUserDrawings, deleteDrawing} from '../../services/Drawing';
import {useAuth} from '../../contexts/AuthContext';
import PasswordChangeModal from '../../components/Modal/PasswordChangeModal';
import DeleteAccountModal from '../../components/Modal/DeleteAccountModal';

export default function ProfilePage() {
    const nav = useNavigate();
    const {authTokens, logout} = useAuth();

    const [username, setUsername] = useState('Username');
    const [email, setEmail] = useState('user@example.com');

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');

    const [modalOpen, setModalOpen] = useState(false);
    const [modalMessage, setModalMessage] = useState('');
    const [modalSuccess, setModalSuccess] = useState(false);

    // For account deletion
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleteAccountLoading, setDeleteAccountLoading] = useState(false);
    const [deleteAccountError, setDeleteAccountError] = useState('');
    const [deleteAccountSuccess, setDeleteAccountSuccess] = useState(false);
    const [deleteAccountMessage, setDeleteAccountMessage] = useState('');

    // Replace fake data with an empty state
    const [drawings, setDrawings] = useState([]);

    useEffect(() => {
        async function fetchUser() {
            try {
                if (!authTokens?.access_token) return;
                const data = await getUserInfo(authTokens.access_token);
                setUsername(data.username);
                setEmail(data.email);
            } catch (e) {
                // Optional: show an error or log out the user
            }
        }
        fetchUser();
    }, [authTokens]);

    // Load user's drawings
    useEffect(() => {
        async function fetchDrawings() {
            try {
                if (!authTokens?.access_token) return;
                const drawingsData = await getUserDrawings(authTokens.access_token);
                // Generate an image from drawing data (canvas)
                const drawingsWithSrc = drawingsData.map(d => ({
                    id: d.drawing_id,
                    src: drawingToDataUrl(d.drawing),
                    word: d.word,
                    predicted_word: d.predicted_word,
                    confidence: d.confidence,
                    correct: d.correct
                }));
                setDrawings(drawingsWithSrc);
            } catch (e) {
                setDrawings([]);
            }
        }
        fetchDrawings();
    }, [authTokens]);

    // Utility function to convert drawing data to image (canvas)
    function drawingToDataUrl(drawing) {
        // drawing: array of strokes {x:[], y:[]}
        const size = 128;
        const padding = 10;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, size, size);
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';

        // Find min/max to normalize
        let xs = [], ys = [];
        drawing.forEach(stroke => {
            xs = xs.concat(stroke.x);
            ys = ys.concat(stroke.y);
        });
        const minX = Math.min(...xs), maxX = Math.max(...xs);
        const minY = Math.min(...ys), maxY = Math.max(...ys);
        const w = maxX - minX, h = maxY - minY;
        const scale = Math.min((size - 2 * padding) / w, (size - 2 * padding) / h);

        // Draw each stroke
        drawing.forEach(stroke => {
            ctx.beginPath();
            stroke.x.forEach((x, i) => {
                const px = ((x - minX) * scale) + padding;
                const py = ((stroke.y[i] - minY) * scale) + padding;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            });
            ctx.stroke();
        });

        return canvas.toDataURL();
    }

    const handleCurrentPasswordChange = e => setCurrentPassword(e.target.value);
    const handleNewPasswordChange = e => setNewPassword(e.target.value);
    const handleChangePassword = async () => {
        try {
            await changePassword(
                currentPassword,
                newPassword,
                authTokens?.access_token
            );
            setModalMessage('Password changed successfully');
            setModalSuccess(true);
            setModalOpen(true);
            setCurrentPassword('');
            setNewPassword('');
        } catch (err) {
            setModalMessage('❌ ' + (err.message || 'Password change failed'));
            setModalSuccess(false);
            setModalOpen(true);
        }
    };

    // Account deletion
    const handleCloseAccount = () => {
        setDeleteModalOpen(true);
        setDeleteAccountError('');
        setDeleteAccountSuccess(false);
        setDeleteAccountMessage('');
    };

    const handleConfirmDelete = async (password) => {
        setDeleteAccountLoading(true);
        setDeleteAccountError('');
        try {
            await deleteAccount(password, authTokens?.access_token);
            setDeleteAccountMessage('Account deleted successfully');
            setDeleteAccountSuccess(true);
        } catch (err) {
            setDeleteAccountError(err.message || 'Account deletion failed');
        } finally {
            setDeleteAccountLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        nav('/login');
    };

    const handleDeleteDrawing = async id => {
        try {
            if (!authTokens?.access_token) return;
            await deleteDrawing(id, authTokens.access_token);
            setDrawings(prev => prev.filter(d => d.id !== id));
        } catch (e) {
            alert('Failed to delete drawing: ' + (e.message || 'Unknown error'));
        }
    };

    const handleDeleteAccountModalClose = () => {
        setDeleteModalOpen(false);
        setDeleteAccountError('');
        setDeleteAccountSuccess(false);
        setDeleteAccountMessage('');
        if (deleteAccountSuccess) {
            logout();
            nav('/login');
        }
    };

    return (
        <div className={styles.page}>
            <NavBar/>

            <div className={styles.topSection}>
                {/* Card 1: Profile details */}
                <div className={styles.card}>
                    <h2 className={styles.cardTitle}>Profile details</h2>
                    <div className={styles.label}>
                        Username
                        <div className={styles.readOnlyBox}>{username}</div>
                    </div>
                    <div className={styles.label}>
                        Email
                        <div className={styles.readOnlyBox}>{email}</div>
                    </div>
                </div>

                {/* Card 2: Change password */}
                <div className={styles.card}>
                    <h2 className={styles.cardTitle}>Change password</h2>
                    <div className={styles.fieldGroup}>
                        <label className={styles.labelSmall}>
                            current password
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={currentPassword}
                                onChange={handleCurrentPasswordChange}
                                className={styles.inputFieldUnderline}
                            />
                        </label>
                        <label className={styles.labelSmall}>
                            new password
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={newPassword}
                                onChange={handleNewPasswordChange}
                                className={styles.inputFieldUnderline}
                            />
                        </label>
                        <button
                            onClick={handleChangePassword}
                            className={styles.primaryButton}
                        >
                            Change password
                        </button>
                    </div>
                </div>

                {/* Card 3: Close account */}
                <div className={styles.card}>
                    <h2 className={styles.cardTitle}>Close account</h2>
                    <p className={styles.infoText}>
                        You can permanently freeze your account or just log out
                    </p>
                    <div className={styles.buttonRowSmall}>
                        <button onClick={handleLogout} className={styles.primaryButton}>
                            Log out
                        </button>
                        <button onClick={handleCloseAccount} className={styles.dangerButton}>
                            Close account
                        </button>
                    </div>
                </div>
            </div>

            {/* "My drawings" section at the bottom */}
            <div className={styles.galleryCard}>
                <h2 className={styles.cardTitle}>My drawings</h2>
                <div className={styles.galleryRow}>
                    {drawings.map((d) => (
                        <div key={d.id} className={styles.drawingCard}>
                            <img
                                src={d.src}
                                alt={`Drawing ${d.id}`}
                                className={styles.thumbnail}
                            />
                            <div className={styles.infoBlock}>
                                <p><strong>Word:</strong> {d.word}</p>
                                <p><strong>Predicted:</strong> {d.predicted_word}</p>
                                <p>
                                    <strong>Result:</strong>{' '}
                                    {d.correct ? (
                                        <span className={styles.correct}>✔ Correct</span>
                                    ) : (
                                        <span className={styles.incorrect}>✘ Incorrect</span>
                                    )}
                                </p>
                            </div>
                            <button
                                onClick={() => handleDeleteDrawing(d.id)}
                                className={styles.deleteButton}
                                title="Delete drawing"
                            >
                                <FiTrash2 className={styles.deleteIcon}/>
                            </button>
                        </div>
                    ))}
                </div>
            </div>
            <PasswordChangeModal
                isOpen={modalOpen}
                onRequestClose={() => setModalOpen(false)}
                message={modalMessage}
                success={modalSuccess}
            />
            {/* Modal for account deletion */}
            <DeleteAccountModal
                isOpen={deleteModalOpen}
                onRequestClose={handleDeleteAccountModalClose}
                onConfirmDelete={handleConfirmDelete}
                loading={deleteAccountLoading}
                error={deleteAccountError}
                success={deleteAccountSuccess}
                message={deleteAccountMessage}
            />
        </div>
    );
}
