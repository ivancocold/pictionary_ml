## 🔹 Functional Requirements

### 🎯 Game Objectives

- Enable users to play a game where they draw a given word.
    
- The system must attempt to guess the drawing using an ML model.
    
- Provide user feedback (score, timer, prediction accuracy).
### 🧑‍💻 User Interaction Flow

1. **Authentication**
    
    - User login/registration (username only for now).
    
2. **Game Start**
    
    - A word from a pre-defined category is randomly chosen.
    
3. **Drawing Interface**
    
    - Real-time digital canvas for sketching.
    - 20–30 second countdown timer per word.
    
4. **Prediction Display**
    
    - ML model predicts while drawing and shows top guesses live or after timeout.
    
5. **Game Summary**
    
    - Number of attempts before correct guess.
    - Whether the model recognized the drawing or not.
    
6. **Feedback Loop (optional)**
    
    - User confirms if prediction was correct (for future model improvement).

### 📊 Data & Visualization

- Display:
    
    - Average model accuracy per word.
    - User leaderboard.
    - Word difficulty ranking (e.g., Top 5 most missed).

## 🔹 Technical Requirements

### 🧱 Architecture

- **Frontend:** JavaScript (e.g., React or simple HTML/JS Canvas)
    
- **Backend:** Python (Flask or FastAPI)
    
- **Database:** MongoDB (for drawings, users, results)
    
- **Model:** PyTorch/TensorFlow/Keras-based classifier
    
- **Communication:** REST APIs

### 📁 Folder Structure

```
pictionary_project/
│
├── backend/                   # FastAPI backend for API, user & score handling
│   ├── app/
│   │   ├── main.py            # FastAPI app entrypoint
│   │   ├── api/
│   │   │   ├── endpoints/
│   │   │   │   └── predict.py # POST endpoint for image classification
│   │   │   └── routes.py      # Include all endpoints
│   │   ├── core/
│   │   │   └── config.py      # Config vars (e.g., CORS, env)
│   │   ├── models/
│   │   │   └── user.py        # SQLAlchemy or Pydantic models
│   │   ├── services/
│   │   │   └── classifier.py  # Calls the ML model for prediction
│   │   └── db/
│   │       ├── database.py    # DB session management
│   │       └── crud.py        # Data access logic (users, drawings, scores)
│   └── requirements.txt       # Backend dependencies
│
├── model/                     # Machine learning training & utilities
│   ├── data/
│   │   └── download_data.py   # Script to fetch & format QuickDraw samples
│   ├── training/
│   │   ├── train_model.py     # Train CNN model
│   │   └── preprocess.py      # Normalize, reshape, augment
│   ├── inference/
│   │   └── predict.py         # Load model & classify new drawings
│   └── saved_models/
│       └── cnn_v1.h5          # Saved Keras model
│
├── frontend/                  # React or Streamlit app
│   ├── public/
│   └── src/
│       ├── components/
│       │   └── Canvas.js      # Drawing interface
│       ├── pages/
│       │   └── GamePage.js    # Game screen with timer, prediction
│       ├── App.js
│       └── index.js
│   └── package.json           # Frontend dependencies
│
├── database/                  # Optional SQL scripts, schema
│   └── init_schema.sql
│
├── docs/                      # Reports, UML, diagrams, planning
│   ├── architecture.puml
│   └── README.md
│
└── docker-compose.yml         # (optional) for unified local dev
```

### 📁 Data Structure (example for MongoDB)

```json
{
  "drawing_id": "unique_id",
  "user_id": "ABC123",
  "timestamp": "2025-05-15T14:30:00Z",
  "word": "apple",
  "recognized": true,
  "drawing": [bitmap data],
  "model_guesses": ["apple", "orange", "ball"],
  "feedback_correct": true
}
```

### ⚙️ ML Model

- Use **QuickDraw dataset** for initial training (10–20 words max).
    
- First version: simple CNN (no real-time training yet).
    
- Goal: recognize a bitmap input as one of the predefined words.

### 🧪 Deployment (optional for Sprint 1)

- Local dev with Docker + Docker Compose.
    
- Basic ML model containerized.
    
- No cloud deployment required yet (bonus).
    

---

## 🔹 Sprint 1 Deliverables (as expected for 27/05)

- ✅ List of chosen categories and associated words.
    
- ✅ Architecture diagram (PlantUML provided or to be included).
    
- ✅ Functional & technical requirements (→ this document).
    
- ✅ First version of data ingestion and drawing storage.
    
- ✅ Basic canvas for user drawing.
    
- ✅ Simple CNN model trained on 5–10 word categories.
    
- ✅ Demo of prediction on static input.
    
- ✅ Draft of project planning (Backlog + Gantt).