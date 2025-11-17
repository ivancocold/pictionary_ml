import React, {forwardRef, useEffect, useImperativeHandle, useRef, useState,} from 'react';
import {FaEraser} from 'react-icons/fa';
import styles from './DrawingCanvas.module.css';

// Remove the canvasRef prop, use the standard React ref
const DrawingCanvas = forwardRef(
    (
        {
            allowDrawing = false,
            strokes,
            setStrokes,
        },
        ref
    ) => {
        // Use internal ref
        const internalCanvasRef = useRef(null);

        const [isDrawing, setIsDrawing] = useState(false);
        const [ctx, setCtx] = useState(null);
        const [currentStroke, setCurrentStroke] = useState({x: [], y: []});

        // Initialize 2D context
        useEffect(() => {
            const canvas = internalCanvasRef.current;
            if (!canvas) return;
            const dpr = window.devicePixelRatio || 1;
            const size = canvas.offsetWidth;
            canvas.width = size * dpr;
            canvas.height = size * dpr;
            canvas.style.width = `${size}px`;
            canvas.style.height = `${size}px`;

            const context = canvas.getContext('2d');
            context.setTransform(1, 0, 0, 1, 0, 0); // reset transform
            context.scale(dpr, dpr);
            context.lineCap = 'round';
            context.strokeStyle = '#000';
            context.lineWidth = 2;
            setCtx(context);
        }, []);

        // Expose clearCanvas externally via ref
        useImperativeHandle(ref, () => ({
            clearCanvas: () => {
                clearCanvas();
            },
            // Optional: expose the DOM canvas if needed
            getCanvas: () => internalCanvasRef.current,
            // Expose current strokes
            getStrokes: () => strokes,
        }));

        // Handle start of drawing
        const handleMouseDown = e => {
            if (!allowDrawing) return;
            if (!ctx) return;
            const {offsetX, offsetY} = e.nativeEvent;
            ctx.beginPath();
            ctx.moveTo(offsetX, offsetY);
            setCurrentStroke({x: [offsetX], y: [offsetY]});
            setIsDrawing(true);
        };

        // Handle drawing in progress
        const handleMouseMove = e => {
            if (!allowDrawing || !isDrawing) return;
            if (!ctx) return;
            const {offsetX, offsetY} = e.nativeEvent;
            ctx.lineTo(offsetX, offsetY);
            ctx.stroke();
            setCurrentStroke(prev => ({
                x: [...prev.x, offsetX],
                y: [...prev.y, offsetY],
            }));
        };

        // End of drawing
        const handleMouseUp = () => {
            if (!allowDrawing) return;
            if (currentStroke.x.length > 0 && setStrokes) {
                setStrokes(prev => [...prev, currentStroke]);
            }
            setCurrentStroke({x: [], y: []});
            setIsDrawing(false);
        };

        // Clear all drawing and strokes
        const clearCanvas = () => {
            const canvas = internalCanvasRef.current;
            if (ctx && canvas) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
            if (setStrokes) setStrokes([]);
        };

        return (
            <div className={styles.wrapper} style={{position: 'relative'}}>
                <button
                    className={styles.clearButton}
                    onClick={clearCanvas}
                    title="Clear"
                >
                    <FaEraser/>
                </button>
                <canvas
                    ref={internalCanvasRef}
                    className={styles.canvas}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    onTouchStart={e => {
                        if (!allowDrawing) return;
                        const touch = e.touches[0];
                        const rect = internalCanvasRef.current.getBoundingClientRect();
                        handleMouseDown({
                            nativeEvent: {
                                offsetX: touch.clientX - rect.left,
                                offsetY: touch.clientY - rect.top,
                            },
                        });
                        e.preventDefault();
                    }}
                    onTouchMove={e => {
                        if (!allowDrawing) return;
                        const touch = e.touches[0];
                        const rect = internalCanvasRef.current.getBoundingClientRect();
                        handleMouseMove({
                            nativeEvent: {
                                offsetX: touch.clientX - rect.left,
                                offsetY: touch.clientY - rect.top,
                            },
                        });
                        e.preventDefault();
                    }}
                    onTouchEnd={handleMouseUp}
                />
            </div>
        );
    }
);

export default DrawingCanvas;

