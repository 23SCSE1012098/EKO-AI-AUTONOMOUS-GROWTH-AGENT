# EKO AI – Autonomous Growth Agent

An AI-powered customer growth and retention management system that analyzes customer purchase activity, identifies customer behavior, and generates personalized recommendations to improve customer engagement and business growth.

## Project Overview

EKO AI helps businesses understand their customers and take data-driven actions to improve customer retention and growth.

The system analyzes customer purchase history, identifies customer inactivity, categorizes customers based on their behavior, and generates personalized recommendations. Users can review, approve, reject, and execute suggested actions through an interactive dashboard.

## Key Features

- Customer Management with customer details and purchase history.
- Customer segmentation into Active, Declining, and Inactive.
- Automated AI-based recommendation generation.
- High, Medium, and Low priority classification.
- Personalized customer message generation.
- Approval and rejection workflow.
- Simulated execution of approved actions.
- Action History tracking.
- Permanent Audit Log for recording system events.
- Dashboard displaying customer and business metrics.
- Customer search, filtering, and sorting functionality.
- Automatic recommendation processing through an autonomous worker.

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
│   ├── action_logger.py
│   └── backfill_priya_audit.py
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

The project uses a customer purchase dataset containing:

- **Total Customers:** 30
- **Customer IDs:** C001 to C030
- **Purchase Records:** 96
- Customer purchase history and spending information.
- Last purchase dates for inactivity analysis.

## Customer Segmentation

Customers are categorized based on the number of days since their last purchase.

| Customer Status | Inactivity Period |
|---|---|
| Active | 30 days or less |
| Declining | 31–60 days |
| Inactive | More than 60 days |

## Recommendation System

The system generates customer-specific recommendations based on purchase activity, spending, purchase frequency, and inactivity.

Examples:

- **Loyalty Rewards:** Exclusive benefits for valuable active customers.
- **Re-engagement Reminders:** Personalized reminders for declining customers.
- **Win-back Campaigns:** Special offers for inactive customers.
- **Repeat Purchase Promotions:** Offers to encourage additional purchases.

Each recommendation is assigned a priority:

- High
- Medium
- Low

## Action Workflow

1. Analyze customer purchase data.
2. Identify customer behavior and inactivity.
3. Generate personalized recommendations.
4. Assign priority levels to recommendations.
5. Allow users to approve or reject recommendations.
6. Execute approved actions.
7. Record activities in the permanent Audit Log.

**Note:** Action execution is simulated. The application does not send real customer messages.

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Python
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/23SCSE1012098/EKO-AI-AUTONOMOUS-GROWTH-AGENT.git
cd EKO-AI-AUTONOMOUS-GROWTH-AGENT
```

### 2. Start the Backend

Install the required Python dependencies:

```bash
python -m pip install fastapi uvicorn pandas
```

Start the backend server from the project root directory:

```bash
python -m uvicorn backend.api:app --reload
```

Backend URL: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### 3. Start the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Frontend URL: http://localhost:5173

## Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Backend home |
| GET | `/dashboard` | Dashboard metrics and data |
| PUT | `/actions/{customer_id}/approval` | Approve or reject an action |
| POST | `/actions/{customer_id}/execute` | Execute an approved action |
| GET | `/action-history` | Retrieve action history |
| GET | `/audit-log` | Retrieve permanent event records |

## Future Enhancements

- Integration with real messaging services.
- Machine learning-based customer behavior prediction.
- Database integration.
- Advanced customer analytics and reporting.
- Automated campaign scheduling.
- Real-time customer activity tracking.

## Author

**Ram Kumar**

B.Tech – Computer Science and Engineering  
Galgotias University  
Batch: 2027