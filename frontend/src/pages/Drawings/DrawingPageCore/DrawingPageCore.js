import React, {useEffect, useRef, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import NavBar from '../../../components/NavBar/NavBar';
import DrawingCanvas from '../../../components/Canva/DrawingCanvas';
import DrawModal from '../../../components/Modal/WordModal';
import PredictionModal from "../../../components/Modal/PredictionModal";
import {submitDrawing as sendDrawing} from '../../../services/Game';
import {useAuth} from "../../../contexts/AuthContext";
import normalStyles from './DrawingPageCore.module.css';

// Import dashboard style for the dropdown
import dashboardStyles from '../../Dashboards/Model/DashboardModelPage.module.css';
import PredictionBubbleModal from '../../../components/Modal/PredictionBubble/PredictionBubbleModal';

export default function DrawingPageCore({mode = "normal", objects = []}) {
    const {authTokens} = useAuth();
    const nav = useNavigate();
    const [modalOpen, setModalOpen] = useState(false);
    const [currentObject, setCurrentObject] = useState('');
    const [isStarted, setIsStarted] = useState(false);
    const [timeLeft, setTimeLeft] = useState(20);
    const timerRef = useRef(null);
    const canvasRef = useRef(null);
    const hasSentRef = useRef(false); // New ref to prevent duplicate submission

    const [strokes, setStrokes] = useState([]);
    const [predictionModalOpen, setPredictionModalOpen] = useState(false);
    const [predictionData, setPredictionData] = useState(null);
    const [quickPrediction, setQuickPrediction] = useState(null);
    const [quickProbability, setQuickProbability] = useState(null);
    const quickPredictionIntervalRef = useRef(null);

    const styles = normalStyles;

    useEffect(() => {
        if (objects.length > 0) {
            const idx = Math.floor(Math.random() * objects.length);
            setCurrentObject(objects[idx].name);
        }
    }, [objects]);

    // Chrono mode: timer
    useEffect(() => {
        if (mode !== "chrono" || !isStarted) return;

        hasSentRef.current = false; // reset guard

        timerRef.current = setInterval(() => {
            setTimeLeft(t => {
                if (t <= 1) {
                    clearInterval(timerRef.current);

                    if (!hasSentRef.current) {
                        hasSentRef.current = true;
                        handleSend(); // Auto-submit only once
                    }

                    return 0;
                }
                return t - 1;
            });
        }, 1000);

        return () => clearInterval(timerRef.current);
    }, [isStarted, mode]);

    // Quick prediction management during drawing
    useEffect(() => {
        if (!isStarted) {
            if (quickPredictionIntervalRef.current) {
                clearInterval(quickPredictionIntervalRef.current);
                quickPredictionIntervalRef.current = null;
            }
            setQuickPrediction(null);
            setQuickProbability(null);
            return;
        }

        // Call every 2 seconds
        quickPredictionIntervalRef.current = setInterval(async () => {
            const canvas = canvasRef.current;
            const canvasEl = canvas?.getCanvas ? canvas.getCanvas() : canvas?.current || canvas;
            const width = canvasEl?.width || 256;
            const height = canvasEl?.height || 256;

            let strokesToSend = strokes;
            if (canvasRef.current && typeof canvasRef.current.getStrokes === 'function') {
                strokesToSend = canvasRef.current.getStrokes();
            }
            const normalized = normalizeStrokes(strokesToSend, width, height);

            const payload = {
                word: currentObject,
                drawing: normalized,
                persist: false
            };

            try {
                const token = authTokens?.access_token;
                const data = await sendDrawing(payload, token);
                if (data && data.prediction) {
                    setQuickPrediction(data.prediction);
                    setQuickProbability(data.confidence);
                } else {
                    setQuickPrediction(null);
                    setQuickProbability(null);
                }
            } catch (err) {
                setQuickPrediction(null);
                setQuickProbability(null);
            }
        }, 2000);

        return () => {
            if (quickPredictionIntervalRef.current) {
                clearInterval(quickPredictionIntervalRef.current);
                quickPredictionIntervalRef.current = null;
            }
        };
        // eslint-disable-next-line
    }, [isStarted, strokes, currentObject, authTokens]);

    function normalizeStrokes(strokes, canvasWidth, canvasHeight) {
        return strokes.map(stroke => ({
            x: stroke.x.map(x => Math.round((x / canvasWidth) * 255)),
            y: stroke.y.map(y => Math.round((y / canvasHeight) * 255))
        }));
    }

    const handleSend = async () => {
        const canvas = canvasRef.current;
        const canvasEl = canvas?.getCanvas ? canvas.getCanvas() : canvas?.current || canvas;
        const width = canvasEl?.width || 256;
        const height = canvasEl?.height || 256;

        // Get strokes from canvasRef if possible
        let strokesToSend = strokes;
        if (canvasRef.current && typeof canvasRef.current.getStrokes === 'function') {
            strokesToSend = canvasRef.current.getStrokes();
        }

        const normalized = normalizeStrokes(strokesToSend, width, height);

        const payload = {
            word: currentObject,
            drawing: normalized,
            persist: true
        };

        try {
            const token = authTokens?.access_token;
            const data = await sendDrawing(payload, token);

            setPredictionData({...data, word: currentObject});
            setPredictionModalOpen(true);
        } catch (err) {
            console.error("Error submitting drawing:", err);
            alert("❌ Submission failed");
        }

        setIsStarted(false);
        setTimeLeft(20);
        setStrokes([]);
        setQuickPrediction(null);
        if (canvasRef.current && typeof canvasRef.current.clearCanvas === 'function') {
            canvasRef.current.clearCanvas();
        }
    };

    const handleOpenModal = () => {
        setTimeLeft(20);
        setModalOpen(true);
    };

    const handleStart = () => {
        setModalOpen(false);
        setIsStarted(true);
        setStrokes([]);
        if (canvasRef.current && typeof canvasRef.current.clearCanvas === 'function') {
            canvasRef.current.clearCanvas();
        }
    };

    // Texts and buttons depending on the mode
    const promptText = mode === "chrono"
        ? "Sketch it in just 20 seconds, rack up points, and watch our AI guess your masterpiece!"
        : "Draw at your own pace, score big, and let our AI unveil what you’ve created!";

    const goButton = (
        <button className={styles.goBtn} onClick={handleOpenModal}>GO</button>
    );
    const sendButton = (
        <button className={styles.sendBtn || styles.goBtn} onClick={handleSend}>Send</button>
    );

    // Replace the button with a dropdown to change mode, with dashboard style
    const handleModeChange = (e) => {
        const value = e.target.value;
        if (value === 'normal') {
            nav('/draw');
        } else {
            nav('/draw/chrono');
        }
    };

    return (
        <div className={styles.page}>
            <NavBar/>
            {/* Dropdown for mode switch, styled and placed like dashboard */}
            <div className={dashboardStyles.dropdownWrapper}>
                <select
                    className={dashboardStyles.dropdown}
                    value={mode}
                    onChange={handleModeChange}
                >
                    <option value="normal">Free Mode</option>
                    <option value="chrono">Chrono Mode</option>
                </select>
            </div>

            <h2 className={styles.prompt}>{promptText}</h2>

            {isStarted ? sendButton : goButton}

            <DrawModal
                isOpen={modalOpen}
                onRequestClose={() => setModalOpen(false)}
                onStart={handleStart}
                objectName={currentObject}
                setObjectName={setCurrentObject}
            />

            <div className={styles.centeredCanvasWrapper}>
                <div className={styles.canvasWrapper}>
                    {mode === "chrono" && isStarted && (
                        <div className={styles.timer}>{timeLeft}s</div>
                    )}
                    <DrawingCanvas
                        ref={canvasRef}
                        strokes={strokes}
                        setStrokes={setStrokes}
                        allowDrawing={isStarted}
                    />
                </div>
            </div>

            {/* Show prediction bubble as a modal overlay only if probability >= 0.2 */}
            {isStarted && quickPrediction && quickProbability >= 0.2 && (
                <PredictionBubbleModal prediction={quickPrediction} probability={quickProbability} />
            )}

            <PredictionModal
                isOpen={predictionModalOpen}
                onRequestClose={() => setPredictionModalOpen(false)}
                predictionData={predictionData}
            />
        </div>
    );
}
