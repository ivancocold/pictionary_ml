import React from 'react';
import {MdDashboard} from 'react-icons/md';
import {FiUser} from 'react-icons/fi';
import {useNavigate} from 'react-router-dom';
import styles from './NavBar.module.css';
import logoImg from '../../assets/logobis.png';

export default function NavBar() {
    const nav = useNavigate();

    return (
        <nav className={styles.nav}>
            <MdDashboard
                onClick={() => nav('/dashboard/model')}
                className={styles.icon}
            />


            <img
                src={logoImg}
                alt="Pictionary logo"
                className={styles.logo}
                onClick={() => nav('/draw')}
            />

            <FiUser
                onClick={() => nav('/profile')}
                className={styles.icon}
            />
        </nav>
    );
}
