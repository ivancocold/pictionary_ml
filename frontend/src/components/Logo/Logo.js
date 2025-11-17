import React from 'react';
import styles from './Logo.module.css';
import logoImg from '../../assets/logo.png';

export default function Logo() {
    return (
        <div className={styles.container}>
            <img src={logoImg} alt="Pictionary logo" className={styles.img}/>
        </div>
    );
}
