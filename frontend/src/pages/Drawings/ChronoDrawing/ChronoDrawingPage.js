import React from 'react';
import DrawingPageCore from '../DrawingPageCore/DrawingPageCore';
import '../DrawingPageCore/DrawingPageCore.module.css';

export default function ChronoDrawingPage({objects = []}) {
    return <DrawingPageCore mode="chrono" objects={objects} />;
}
