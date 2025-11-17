import React, {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {HiOutlineMail} from 'react-icons/hi';
import {FiLock} from 'react-icons/fi';
import styles from './LoginPage.module.css';
import {login as loginApi} from '../../services/Auth';
import {useAuth} from '../../contexts/AuthContext';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const nav = useNavigate();
    const {login} = useAuth();

    const handleLogin = async e => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const {access_token, refresh_token, token_type} = await loginApi(email, password);

            login({access_token, refresh_token, token_type});

            setLoading(false);
            nav('/draw');
        } catch (err) {
            setError(err.message || 'Identifiants invalides');
            setLoading(false);
        }
    };

    return (
        <form className={styles.form} onSubmit={handleLogin}>
            <h2 className={styles.title}>Login</h2>

            <label className={styles.field}>
                <HiOutlineMail className={styles.icon}/>
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className={styles.input}
                    required
                />
            </label>

            <label className={styles.field}>
                <FiLock className={styles.icon}/>
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className={styles.input}
                    required
                />
            </label>

            {error && <div className={styles.error}>{error}</div>}

            <button type="submit" className={styles.btn} disabled={loading}>
                {loading ? 'Connexion…' : 'Login'}
            </button>

            <div className={styles.links}>
                <Link to="/create-account" className={styles.link}>Create Account</Link>
                <Link to="#" className={styles.link}>Forgot Password?</Link>
            </div>
        </form>
    );
}
