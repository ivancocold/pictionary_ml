# API Endpoints Documentation

## Overview

The folder [rest-services](../rest-services) contains examples for all backend services and serves as a Bruno collection.
If you want to test the API endpoints, you can use the provided curl commands or import the collection into Bruno or Postman.

## Authentication

### POST `/auth/register`
**Description:**  
Create a new user.

**Request Body:**
- `username` (str): Username
- `email` (str): User's email
- `password` (str): Password

**Response:**
- 200: `{ "message": "User registered successfully" }`
- 400: `{ "detail": "Email already registered" }`

**Curl Example:**
```bash
curl --request POST \
  --url http://127.0.0.1:8000/auth/register \
  --header 'content-type: application/json' \
  --data '{
  "username": "matto",
  "email": "matto@example.com",
  "password": "zob"
}'
```

---

### POST `/auth/login`
**Description:**  
Authenticate a user and return access tokens.

**Request Body:**
- `email` (str): User's email
- `password` (str): Password

**Response:**
- 200:  
  ```json
  {
    "access_token": "<jwt>",
    "refresh_token": "<jwt>",
    "token_type": "bearer"
  }
  ```
- 401: `{ "detail": "Invalid credentials" }`

**Curl Example:**
```bash
curl --request POST \
  --url http://127.0.0.1:8000/auth/login \
  --header 'content-type: application/json' \
  --data '{
  "email": "matto@example.com",
  "password": "zob"
}'
```

---

### POST `/auth/refresh`
**Description:**  
Refresh the access token using a refresh token.

**Request Body:**
- `refresh_token` (str): JWT refresh token

**Response:**
- 200:  
  ```json
  {
    "access_token": "<jwt>",
    "token_type": "bearer"
  }
  ```
- 401: `{ "detail": "<reason>" }`

**Curl Example:**
```bash
curl --request POST \
  --url http://127.0.0.1:8000/auth/refresh \
  --header 'content-type: application/json' \
  --data '{
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJtYXR0b0BleGFtcGxlLmNvbSIsImV4cCI6MTc0ODQ0MjU0OCwidHlwZSI6InJlZnJlc2gifQ.2T0WG_FKOccp6cQUJB1_MXUp-QLyxTof_hLI3yAh7M0"
}'
```

---

## Game

### GET `/game/word`
**Description:**  
Retrieve a random word for the game. Requires authentication.

**Headers:**
- `Authorization: Bearer <access_token>`

**Response:**
- 200:  
  ```json
  {
    "word": "<word>",
    "category": "<category>"
  }
  ```
- 404: `{ "detail": "No words found in the database." }`

***Curl Example:**
```bash
curl --request GET \
  --url http://127.0.0.1:8000/game/word \
  --header 'authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJtYXR0b0BleGFtcGxlLmNvbSIsImV4cCI6MTc0Nzk4ODA2OH0.IYXkih804DZiGi-uqjQJdnTFh3DP2uXuJERqykbuEec'
```

### POST `/game/predict`
**Description:**  
Predict the word represented by a drawing. Optionally persists the drawing and prediction to the database. Requires authentication.

**Headers:**
- `Authorization: Bearer <access_token>`

**Request Body:**
- `word` (str): The target word the user was attempting to draw.
- `drawing` (list): List of strokes, each stroke is a dict with `x` and `y` coordinate arrays.
- `persist` (bool, optional): Whether to save the drawing and prediction to the database. Default is `false`.

**Response:**
- 200:  
  ```json
  {
    "prediction": "<predicted_word>",
    "confidence": <float>,
    "top_k": [
      ["<word1>", <score1>],
      ["<word2>", <score2>],
      ...
    ]
  }
  ```
- 401: `{ "detail": "Not authenticated" }`

**Curl Example:**
```bash
curl --request POST \
  --url http://127.0.0.1:8000/game/predict-drawing \
  --header 'authorization: Bearer <access_token>' \
  --header 'content-type: application/json' \
  --data '{
    "persist": true,
    "word": "apple",
    "drawing": [
      { "x": [98, 99, 100], "y": [88, 88, 88] }
    ]
  }'
```

---

## Drawings

### GET `/drawings/my-drawings`
**Description:**  
Retrieve all drawings submitted by the authenticated user, along with their associated words, predictions, and confidence scores.

**Headers:**
- `Authorization: Bearer <access_token>`

**Response:**
- 200:  
  ```json
  {
    "drawings": [
      {
        "drawing_id": "<id>",
        "drawing": [ ... ],
        "word": "<original_word>",
        "predicted_word": "<predicted_word>",
        "confidence": <float>,
        "correct": <bool>
      },
      ...
    ]
  }
  ```
- 401/404: `{ "detail": "<reason>" }`

**Curl Example:**
```bash
curl --request GET \
  --url http://127.0.0.1:8000/drawings/my-drawings \
  --header 'authorization: Bearer <access_token>'
```

---

### DELETE `/drawings/delete/{drawing_id}`
**Description:**  
Delete a specific drawing belonging to the authenticated user. Also deletes any associated predictions.

**Headers:**
- `Authorization: Bearer <access_token>`

**Path Parameters:**
- `drawing_id` (str): The ID of the drawing to delete.

**Response:**
- 200: `{ "message": "Drawing deleted successfully." }`
- 401/404: `{ "detail": "<reason>" }`

**Curl Example:**
```bash
curl --request DELETE \
  --url http://127.0.0.1:8000/drawings/delete/<drawing_id> \
  --header 'authorization: Bearer <access_token>'
```