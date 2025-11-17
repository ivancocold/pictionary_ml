import React, {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import NavBar from '../../../components/NavBar/NavBar';
import styles from './DashboardUserPage.module.css';

const MODEL_CHARTS = [
    'User Score Over Time',
    'DrawingPage Time Distribution',
    'Average Score by Word Category',
    'Drawn Themes Word Cloud',
];

export default function DashboardUserPage() {
    const nav = useNavigate();
    const [dashboardType, setDashboardType] = useState('user');

    const handleChange = (e) => {
        const value = e.target.value;
        setDashboardType(value);
        if (value === 'user') {
            nav('/dashboard/user');
        } else {
            nav('/dashboard/model');
        }
    };

    return (
        <div className={styles.page}>
            <NavBar/>


            <div className={styles.dropdownWrapper}>
                <select
                    className={styles.dropdown}
                    value={dashboardType}
                    onChange={handleChange}
                >
                    <option value="model">Model Dashboard</option>
                    <option value="user">User Dashboard</option>
                </select>
            </div>

            {/* Cards grid */}
            <div className={styles.grid}>
                {MODEL_CHARTS.map((title, idx) => (
                    <div key={idx} className={styles.card}>
                        <h3 className={styles.cardTitle}>{title}</h3>
                        {/* Graphs will be integrated here */}
                        <div className={styles.placeholderChart}>
              <span className={styles.placeholderText}>
                (Graph coming soon…)
              </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
