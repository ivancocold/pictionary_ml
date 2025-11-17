import React from 'react';
import DrawingPageCore from '../DrawingPageCore/DrawingPageCore';
import '../DrawingPageCore/DrawingPageCore.module.css';

export default function DrawingPage({objects = []}) {
    return <DrawingPageCore mode="normal" objects={objects} />;
}
