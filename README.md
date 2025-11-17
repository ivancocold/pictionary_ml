# 🧠 Pictionary ML Game

An interactive web app where users draw objects or food, and an ML model tries to guess the sketch — inspired by Google’s Quick, Draw!

## 📝 Overview

Pictionary ML is a full-stack application where users draw a randomly chosen word on a digital canvas. An ML model attempts to recognize the drawing in real time, providing predictions and feedback. The app supports user authentication, drawing history, and visualizations of model performance.

## 🎮 User Flow

1. **Register/Login:** Users create an account or log in.
2. **Start Game:** A random word from a chosen category is presented.
3. **Draw:** Users sketch the word on a digital canvas (20–30s timer).
4. **Prediction:** The ML model predicts the drawing, showing top guesses.
5. **Feedback:** Users see if the model guessed correctly and can confirm/correct.
6. **Summary:** View attempts, accuracy, and drawing history.

## 🚀 Deployment with Docker

1. Clone the repository:
    ```sh
    git clone https://devops.telecomste.fr/le-bars.matteo/Pictionary-ML.git
    cd Pictionary-ML
    ```
2. Build and run the containers:
    ```sh
    docker-compose up --build
    ```
3. Access the app at `http://localhost:3000` (frontend) and `http://localhost:8000/docs` (backend API docs).

## 📚 Documentation

- [Functional Requirements](docs/functional_requirements.md)
- [API Endpoints](docs/endpoints_description.md)
- [Architecture Diagram](docs/architecture.puml)
- [Database Schema](docs/database_architecture.puml)

## 🛠️ Features

- Real-time drawing and ML prediction
- User authentication and dashboard
- Drawing history and leaderboard
- Model accuracy and word difficulty stats
- ML model trained on QuickDraw dataset

## 🧱 Tech Stack

- **Frontend:** React, HTML Canvas, React Charts
- **Backend:** FastAPI (Python)
- **ML:** TensorFlow / Keras / PyTorch
- **Database:** MongoDB
- **Deployment:** Docker, Docker Compose

## 📁 Project Structure

```text
pictionary_project/
│
├── backend/         # FastAPI backend (API, user, score, prediction)
├── model/           # ML model training, inference, data scripts
├── frontend/        # React app (drawing, game UI, dashboard)
├── database/        # (Optional) SQL scripts, schema
├── docs/            # Requirements, API, architecture, planning
└── docker-compose.yml
```

## 🔗 API Reference

See [API Endpoints Documentation](docs/endpoints_description.md) for details and usage examples.

**Main endpoints:**
- `POST /auth/register` – Register a new user
- `POST /auth/login` – Login and get tokens
- `GET /game/word` – Get a random word (auth required)
- `POST /game/predict` – Predict a drawing (auth required)
- `GET /drawings/my-drawings` – Get your drawing history
- `DELETE /drawings/delete/{drawing_id}` – Delete a drawing

## 🏗️ Architecture

- **Frontend:** Drawing canvas, game UI, dashboard (React)
- **Backend:** REST API (FastAPI), user/session management, prediction service
- **ML Model:** CNN trained on QuickDraw, served for inference
- **Database:** MongoDB for users, drawings, predictions

See [architecture.puml](docs/architecture.puml) for a PlantUML diagram and [database_architecture.puml](docs/database_architecture.puml) for the database schema.

## 📊 Example Data Structure

```json
{
  "drawing_id": "unique_id",
  "user_id": "ABC123",
  "timestamp": "2025-05-15T14:30:00Z",
  "word": "apple",
  "recognized": true,
  "drawing": [ ... ],
  "model_guesses": ["apple", "orange", "ball"],
  "feedback_correct": true
}
```

## 🧪 Development & Deployment

- Local development with Docker Compose
- ML model containerized for inference
- No cloud deployment required for initial version

---
