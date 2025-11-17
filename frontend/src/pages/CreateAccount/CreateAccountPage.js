import React, {useState} from 'react';
import styles from './CreateAccountPage.module.css';
import {FiLock, FiUser} from 'react-icons/fi';
import {HiOutlineMail} from 'react-icons/hi';
import {Link, useNavigate} from 'react-router-dom';
import {register, login as loginApi} from '../../services/Auth'; // add loginApi
import {useAuth} from '../../contexts/AuthContext'; // add

export default function CreateAccountPage() {
    const nav = useNavigate();
    const {login} = useAuth(); // add
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [pass, setPass] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            await register(username, email, pass);
            // Call login right after registration
            const {access_token, refresh_token, token_type} = await loginApi(email, pass);
            login({access_token, refresh_token, token_type});
            setLoading(false);
            nav('/draw');
        } catch (err) {
            setError(err.message || 'Unknown error');
            setLoading(false);
        }
    };

    return (
        <form className={styles.form} onSubmit={handleSubmit}>
            <h2 className={styles.title}>Create an account</h2>

            <label className={styles.field}>
                <FiUser className={styles.icon}/>
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    className={styles.input}
                    required
                />
            </label>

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
                    value={pass}
                    onChange={e => setPass(e.target.value)}
                    className={styles.input}
                    required
                />
            </label>

            {error && <div className={styles.error}>{error}</div>}

            <button type="submit" className={styles.btn} disabled={loading}>
                {loading ? 'Creating…' : 'Create Account'}
            </button>

            <div className={styles.backLink}>
                <Link to="/">← Back to Login</Link>
            </div>
        </form>
    );
}
