import os

import numpy as np
from PIL import Image, ImageDraw
from sklearn.preprocessing import LabelEncoder
from tensorflow.keras.models import load_model

from ..core.config import MODEL_PATH, MODEL_NAME, LABEL_ENCODER_NAME, IMG_SIZE


def draw_strokes(strokes, size=IMG_SIZE):
    """
    Convert a list of strokes to a grayscale image array.
    Each stroke is a dict with 'x' and 'y' lists.
    """
    img = Image.new("L", (256, 256), color=255)
    draw = ImageDraw.Draw(img)
    for stroke in strokes:
        x = stroke["x"]
        y = stroke["y"]
        for i in range(len(x) - 1):
            draw.line([x[i], y[i], x[i + 1], y[i + 1]], fill=0, width=4)
    img = img.resize((size, size))
    return np.array(img)


# Load model and label encoder only once for efficiency
_model = None
_label_encoder = None


def _load_model_and_encoder():
    """
    Load and cache the ML model and label encoder.
    """
    global _model, _label_encoder
    if _model is None:
        _model = load_model(os.path.join(MODEL_PATH, MODEL_NAME))
    if _label_encoder is None:
        _label_encoder = LabelEncoder()
        _label_encoder.classes_ = np.load(os.path.join(MODEL_PATH, LABEL_ENCODER_NAME), allow_pickle=True)
    return _model, _label_encoder


def predict(drawing, top_k=5):
    """
    Predict the class of a drawing.

    Args:
        drawing (list): List of strokes, each as {'x': [...], 'y': [...]}
        top_k (int): Number of top predictions to return

    Returns:
        dict: {
            "top1": str,  # top predicted label
            "top_k": list of (label, score),
            "confidence": float  # probability of top1
        }
    """
    model, label_encoder = _load_model_and_encoder()
    # Convert strokes to image
    img = draw_strokes(drawing)
    # Preprocess image for model input
    img_input = img.astype("float32") / 255.0
    img_input = np.expand_dims(img_input, axis=(0, -1))
    # Predict probabilities
    preds = model.predict(img_input)
    # Get indices of top-k predictions
    top_indices = np.argsort(preds[0])[::-1][:top_k]
    # Decode labels and get scores
    top_k_labels = label_encoder.inverse_transform(top_indices)
    top_k_scores = preds[0][top_indices]
    return {
        "top1": top_k_labels[0],
        "top_k": list(zip(top_k_labels, top_k_scores)),
        "confidence": float(top_k_scores[0])
    }
