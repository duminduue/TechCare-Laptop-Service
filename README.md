# TechCare – AI-Powered Laptop Service Management System

TechCare is a full-stack laptop repair and service-centre management application. It brings repair-job handling, inventory tracking and AI-assisted fault classification together in one system.

> **Project status:** Development project. The application has been pushed to GitHub; local setup and runtime behaviour may require environment-specific configuration.

## Main Features

- **Repair management** – create and manage laptop repair records and track parts used for each repair.
- **Inventory management** – add, edit and remove stock items, record stock-in and stock-out movements, and review stock history.
- **Repair parts tracking** – connect parts used in repair jobs with inventory records. The backend includes stock deduction and restoration logic for repair operations.
- **AI-assisted fault diagnosis** – send a fault description to the Python AI service to predict a fault category, return confidence and alternative predictions, and provide diagnostic checks and suggested parts.
- **Analytics** – backend analytics endpoint for an overview of service-centre activity.
- **Machine-learning model** – TF-IDF text features with Logistic Regression, trained for laptop fault-category classification using repair-description data.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, CSS |
| Backend API | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| AI service | Python, FastAPI, Uvicorn |
| Machine learning | scikit-learn, TF-IDF, Logistic Regression, joblib |
| Data processing | pandas |

## Repository Structure

```text
TechCare-Laptop-Service/
├── ai-service/
│   └── app.py                  # FastAPI prediction service
├── backend/
│   ├── server.js               # Express API and MongoDB models/routes
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── RepairManagement.tsx
│   │   ├── InventoryManagement.tsx
│   │   └── AIIntelligence.tsx
│   ├── package.json
│   └── vite.config.ts
└── ml/
    ├── data/                   # Training and analysis datasets
    ├── models/                 # Trained model files
    ├── train_model.py
    ├── train_model_v2.py
    └── requirements.txt
```

## Prerequisites

Install the following before running the project:

- Node.js and npm
- Python 3.12 recommended for the ML environment
- MongoDB Atlas account or another MongoDB instance
- Git

## Local Setup

Clone the repository:

```bash
git clone https://github.com/duminduue/TechCare-Laptop-Service.git
cd TechCare-Laptop-Service
```

### 1. Configure the backend

Create a `.env` file inside the `backend/` directory. Do not commit this file or share database credentials.

Example:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Install dependencies and start the API:

```bash
cd backend
npm install
node server.js
```

The backend is configured to use port `5000` by default. Keep this terminal running.

### 2. Start the AI service

Open a second terminal from the repository root:

```bash
cd ai-service
python -m venv .venv
```

Activate the virtual environment:

**Windows PowerShell**
```powershell
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux**
```bash
source .venv/bin/activate
```

Install the service and ML dependencies:

```bash
pip install fastapi uvicorn pydantic joblib scikit-learn pandas
```

Start the AI service:

```bash
uvicorn app:app --host 127.0.0.1 --port 8001
```

The AI service expects the trained model at:

```text
ml/models/fault_category_model_v2.pkl
```

### 3. Start the frontend

Open a third terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite in the terminal (commonly `http://localhost:5173`).

## Service Overview

| Service | Default address |
|---|---|
| Frontend (Vite) | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| Python AI service | http://127.0.0.1:8001 |

The frontend, backend and AI service are separate processes. Start all three in separate terminals when using the complete application.

## Machine-Learning Notes

The current fault-category model uses a text-classification pipeline based on TF-IDF and Logistic Regression. The AI service loads the serialized model from `ml/models/fault_category_model_v2.pkl` and exposes a prediction endpoint.

The model's output is an AI-assisted classification, not a substitute for physical inspection or a technician's final diagnosis. Confidence scores should be interpreted as model estimates, not guaranteed accuracy.

The repository includes dataset files and serialized model artifacts. Check the dataset's original source and licence before redistributing or using it outside this project.

## Security

- Keep `backend/.env` private. Never commit MongoDB connection strings, passwords, API keys or other secrets.
- Use a restricted database user and rotate credentials if they have ever been exposed.
- Configure CORS, network access and environment variables appropriately before any production deployment.
- Do not expose the development AI service directly to the public internet without suitable security controls.

## Current Limitations

- This repository documents the development setup; it does not claim that a production deployment is available.
- Dependency versions and environment configuration may need adjustment for your machine.
- The `ml/requirements.txt` file is currently empty; the installation command above lists the Python packages used by the current service and training code.

## Future Improvements

- Add automated tests for the main repair and inventory workflows.
- Add role-based authentication and authorization.
- Improve deployment configuration and production monitoring.
- Add model evaluation documentation and a repeatable training pipeline.

## Author

**Dumindu Udakara Ekanayaka**

BEng (Hons) Mechatronics & Robotics Engineering

GitHub: [@duminduue](https://github.com/duminduue)

---

If you find this project useful or have suggestions, feel free to open an issue or submit a pull request.
