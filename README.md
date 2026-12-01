
# EKO AI – Autonomous Growth Agent

An AI-powered customer growth and retention management system that analyzes customer purchase activity, identifies customer behavior, and generates personalized recommendations to improve customer engagement.

## Project Overview

EKO AI helps businesses understand their customers and take data-driven actions for customer retention and growth.

The system analyzes customer purchase history, categorizes customers based on inactivity, generates recommendations, and allows users to approve, reject, and execute suggested actions.

## Key Features

- Customer Management with customer details and purchase history.
- Customer segmentation into Active, Declining, and Inactive.
- Automated AI-based recommendation generation.
- High, Medium, and Low priority classification.
- Personalized customer message generation.
- Approval and rejection workflow.
- Simulated action execution.
- Action History tracking.
- Permanent Audit Log for recording system events.
- Dashboard with customer and business metrics.
- Search, filtering, and sorting functionality.

## Technology Stack

### Backend
- Python
- FastAPI
- Pandas
- Uvicorn

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Data Storage
- CSV-based customer and action records

## Project Structure

```text
EKO-AI-AGENT/
│
├── backend/
│   ├── main.py
│   ├── customer_analysis.py
│   ├── recommendations.py
│   ├── message_generator.py
│   ├── autonomous_worker.py
│   ├── api.py
│   └── action_logger.py
│
├── data/
│   ├── customers.csv
│   ├── action_plan.csv
│   ├── action_plan_backup.csv
│   └── action_history.csv
│
├── frontend/
│   └── src/
│       ├── App.jsx
│       └── App.css
│
├── test_invalid_status.py
├── .gitignore
└── README.md
```

## Dataset

- Total Customers: 30
- Customer IDs: C001 to C030
- Purchase Records: 96
- Customer purchase and activity analysis.

## Customer Segmentation

| Customer Status | Inactivity |
|---|---|
| Active | 30 days or less |
| Declining | 31–60 days |
| Inactive | More than 60 days |

## Recommendation System

The system generates customer-specific recommendations based on purchase activity, spending, and inactivity.

Examples:
- Loyalty rewards for valuable active customers.
- Re-engagement reminders for declining customers.
- Win-back campaigns for inactive customers.
- Repeat purchase promotions for active customers.

## Action Workflow

1. Analyze customer purchase data.
2. Generate personalized recommendations.
3. Assign recommendation priorities.
4. Approve or reject recommendations.
5. Execute approved actions.
6. Record activities in the Audit Log.

**Note:** Action execution is simulated. The application does not send real customer messages.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/23SCSE1012098/EKO-AI-AUTONOMOUS-GROWTH-AGENT.git
cd EKO-AI-AUTONOMOUS-GROWTH-AGENT
```

### 2. Start the Backend

**Install dependencies:**

```bash
python -m pip install fastapi uvicorn pandas
```

**Start the backend server:**

```bash
python -m uvicorn backend.api:app --reload
```

Backend URL: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### 3. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:
http://localhost:5173

## Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | / | Backend home |
| GET | /dashboard | Dashboard data |
| PUT | /actions/{customer_id}/approval | Approve or reject action |
| POST | /actions/{customer_id}/execute | Execute approved action |
| GET | /action-history | Action history |
| GET | /audit-log | Permanent event records |

## Future Enhancements

- Integration with real messaging services.
- Machine learning-based customer prediction.
- Database integration.
- Advanced customer analytics.
- Automated campaign scheduling.

## Author

**Ram Kumar**

B.Tech – Computer Science and Engineering  
Galgotias University  
Batch: 2027
