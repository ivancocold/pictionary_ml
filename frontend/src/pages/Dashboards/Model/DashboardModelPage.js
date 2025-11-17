import React, {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import NavBar from '../../../components/NavBar/NavBar';
import styles from './DashboardModelPage.module.css';

import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import {getWordAccuracies, getTopChallengingWords, getGlobalGuessStats, getConfusionMatrixOverTime} from '../../../services/Predictions';
import {useAuth} from "../../../contexts/AuthContext";

const MODEL_CHARTS = [
    'Model Accuracy by Word',
    'Accuracy Over Time',
    'Top 5 Most Challenging Words',
    'Accuracy Donut Chart'
];

export default function DashboardModelPage() {
    const nav = useNavigate();
    const {authTokens} = useAuth();
    const [dashboardType, setDashboardType] = useState('model');
    const [accuracyByWordData, setAccuracyByWordData] = useState([]);
    const [loadingWordAcc, setLoadingWordAcc] = useState(true);
    const [errorWordAcc, setErrorWordAcc] = useState(null);
    const [challengingWordsData, setChallengingWordsData] = useState([]);
    const [loadingChallengingWords, setLoadingChallengingWords] = useState(true);
    const [errorChallengingWords, setErrorChallengingWords] = useState(null);
    const [confusionMatrixData, setConfusionMatrixData] = useState(null);
    const [loadingConfMatrix, setLoadingConfMatrix] = useState(true);
    const [errorConfMatrix, setErrorConfMatrix] = useState(null);
    const [accuracyOverTimeData, setAccuracyOverTimeData] = useState([]);
    const [loadingAccuracyOverTime, setLoadingAccuracyOverTime] = useState(true);
    const [errorAccuracyOverTime, setErrorAccuracyOverTime] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoadingWordAcc(true);
            setErrorWordAcc(null);
            try {
                const token = authTokens?.access_token;
                const data = await getWordAccuracies(token);
                setAccuracyByWordData(data);
            } catch (err) {
                setErrorWordAcc('Error loading data');
            } finally {
                setLoadingWordAcc(false);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        const fetchChallengingWords = async () => {
            setLoadingChallengingWords(true);
            setErrorChallengingWords(null);
            try {
                const token = authTokens?.access_token;
                const data = await getTopChallengingWords(token);
                setChallengingWordsData(data);
            } catch (err) {
                setErrorChallengingWords('Error loading challenging words');
            } finally {
                setLoadingChallengingWords(false);
            }
        };
        fetchChallengingWords();
    }, [authTokens]);

    useEffect(() => {
        const fetchConfMatrix = async () => {
            setLoadingConfMatrix(true);
            setErrorConfMatrix(null);
            try {
                const token = authTokens?.access_token;
                const data = await getGlobalGuessStats(token);
                // Adapt data for PieChart
                setConfusionMatrixData([
                    {name: 'Correct guesses', value: data.correct_guesses},
                    {name: 'Incorrect guesses', value: data.bad_guesses},
                ]);
            } catch (err) {
                setErrorConfMatrix('Error loading accuracy donut chart');
            } finally {
                setLoadingConfMatrix(false);
            }
        };
        fetchConfMatrix();
    }, [authTokens]);

    useEffect(() => {
        const fetchAccuracyOverTime = async () => {
            setLoadingAccuracyOverTime(true);
            setErrorAccuracyOverTime(null);
            try {
                const token = authTokens?.access_token;
                const data = await getConfusionMatrixOverTime(token);
                // Adapt data for the LineChart
                const formatted = data.map(item => ({
                    period: item.date,
                    accuracy: item.accuracy
                }));
                setAccuracyOverTimeData(formatted);
            } catch (err) {
                setErrorAccuracyOverTime('Error loading data');
            } finally {
                setLoadingAccuracyOverTime(false);
            }
        };
        fetchAccuracyOverTime();
    }, [authTokens]);

    const COLORS = ['#0088FE', '#FF8042', '#00C49F', '#FFBB28'];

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
            <div className={styles.grid}>
                {MODEL_CHARTS.map((title, idx) => (
                    <div key={idx} className={styles.card}>
                        <h3 className={styles.cardTitle}>{title}</h3>
                        <div className={styles.chartContainer} style={{width: '100%', height: 300}}>
                            <ResponsiveContainer width="100%" height="100%">
                                {idx === 0 && (
                                    loadingWordAcc ? (
                                        <div>Loading...</div>
                                    ) : errorWordAcc ? (
                                        <div style={{color: 'red'}}>{errorWordAcc}</div>
                                    ) : (
                                        <BarChart data={accuracyByWordData}
                                                  margin={{top: 20, right: 20, left: 0, bottom: 20}}>
                                            <CartesianGrid strokeDasharray="3 3"/>
                                            <XAxis dataKey="word"/>
                                            <YAxis domain={[0, 100]}/>
                                            <Tooltip/>
                                            <Legend/>
                                            <Bar dataKey="accuracy" name="Accuracy (%)" fill="#8884d8"/>
                                        </BarChart>
                                    )
                                )}
                                {idx === 1 && (
                                    loadingAccuracyOverTime ? (
                                        <div>Loading...</div>
                                    ) : errorAccuracyOverTime ? (
                                        <div style={{color: 'red'}}>{errorAccuracyOverTime}</div>
                                    ) : (
                                        <LineChart data={accuracyOverTimeData}
                                                   margin={{top: 20, right: 20, left: 0, bottom: 20}}>
                                            <CartesianGrid strokeDasharray="3 3"/>
                                            <XAxis dataKey="period"/>
                                            <YAxis domain={[0, 100]}/>
                                            <Tooltip/>
                                            <Legend/>
                                            <Line type="monotone" dataKey="accuracy" name="Accuracy (%)" stroke="#82ca9d"
                                                  strokeWidth={2} dot={{r: 4}}/>
                                        </LineChart>
                                    )
                                )}
                                {idx === 2 && (
                                    loadingChallengingWords ? (
                                        <div>Loading...</div>
                                    ) : errorChallengingWords ? (
                                        <div style={{color: 'red'}}>{errorChallengingWords}</div>
                                    ) : (
                                        <BarChart data={challengingWordsData}
                                                  margin={{top: 20, right: 20, left: 0, bottom: 20}}>
                                            <CartesianGrid strokeDasharray="3 3"/>
                                            <XAxis dataKey="word"/>
                                            <YAxis domain={[0, 100]}/>
                                            <Tooltip/>
                                            <Legend/>
                                            <Bar dataKey="errorRate" name="Error Rate (%)" fill="#ffc658"/>
                                        </BarChart>
                                    )
                                )}
                                {idx === 3 && (
                                    loadingConfMatrix ? (
                                        <div>Loading...</div>
                                    ) : errorConfMatrix ? (
                                        <div style={{color: 'red'}}>{errorConfMatrix}</div>
                                    ) : (
                                        <PieChart>
                                            <Tooltip/>
                                            <Legend
                                                layout="vertical"
                                                align="right"
                                                verticalAlign="middle"
                                                iconSize={10}
                                                wrapperStyle={{fontSize: '0.85rem'}}
                                            />
                                            <Pie
                                                data={confusionMatrixData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="45%"
                                                cy="50%"
                                                innerRadius={40}
                                                outerRadius={80}
                                                paddingAngle={3}
                                                labelLine={false}
                                                label={false}
                                            >
                                                {confusionMatrixData && confusionMatrixData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]}/>
                                                ))}
                                            </Pie>
                                        </PieChart>
                                    )
                                )}
                            </ResponsiveContainer>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}