
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Literal
from datetime import datetime
import pandas as pd
import os

from backend.action_logger import log_event, get_history


app = FastAPI(title="EKO AI Agent API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "https://eko-ai-autonomous-growth-agent.onrender.com"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "..", "data")

ACTIONS_FILE = os.path.join(DATA_DIR, "action_plan.csv")
CUSTOMERS_FILE = os.path.join(DATA_DIR, "customers.csv")


class ApprovalRequest(BaseModel):
    status: Literal["Approved", "Rejected"]


def load_actions():
    return pd.read_csv(
        ACTIONS_FILE,
        dtype={"customer_id": str}
    )


def save_actions(actions):
    actions.to_csv(ACTIONS_FILE, index=False)


def get_customer_name(actions, customer_id):
    row = actions.loc[
        actions["customer_id"] == customer_id
    ]

    if row.empty:
        return customer_id

    return row.iloc[0]["name"]


# Home
@app.get("/")
def home():
    return {"message": "EKO AI Agent API is running"}


# Dashboard
@app.get("/dashboard")
def get_dashboard():

    customers = pd.read_csv(
        CUSTOMERS_FILE,
        dtype={"customer_id": str}
    )

    actions = load_actions()

    total_customers = int(
        customers["customer_id"].nunique()
    )

    total_revenue = float(
        customers["amount"].sum()
    )

    active = int(
        (actions["days_inactive"] <= 30).sum()
    )

    declining = int(
        (
            (actions["days_inactive"] > 30) &
            (actions["days_inactive"] <= 60)
        ).sum()
    )

    inactive = int(
        (actions["days_inactive"] > 60).sum()
    )

    return {
        "total_customers": total_customers,
        "total_revenue": total_revenue,
        "active_customers": active,
        "declining_customers": declining,
        "inactive_customers": inactive,
        "total_actions": len(actions),
        "actions": actions.fillna("").to_dict(orient="records")
    }


# Approve or reject
@app.put("/actions/{customer_id}/approval")
def update_approval(customer_id: str, request: ApprovalRequest):

    actions = load_actions()

    matching_customer = (
        actions["customer_id"] == customer_id
    )

    if not matching_customer.any():
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    if "execution_status" in actions.columns:

        current_execution = actions.loc[
            matching_customer,
            "execution_status"
        ].iloc[0]

        if current_execution == "Executed":
            raise HTTPException(
                status_code=400,
                detail="Executed action cannot be changed"
            )

    if "action_updated_at" not in actions.columns:
        actions["action_updated_at"] = ""

    if "execution_status" not in actions.columns:
        actions["execution_status"] = "Not Executed"

    if "execution_updated_at" not in actions.columns:
        actions["execution_updated_at"] = ""

    actions.loc[
        matching_customer,
        "approval_status"
    ] = request.status

    timestamp = datetime.now().astimezone().isoformat(
        timespec="seconds"
    )

    actions.loc[
        matching_customer,
        "action_updated_at"
    ] = timestamp

    save_actions(actions)

    row = actions.loc[matching_customer].iloc[0]

    # Permanent audit logging
    log_event(
        customer_id=customer_id,
        name=row["name"],
        event=f"Action {request.status}",
        action=row["recommended_action"],
        priority=row["priority"],
        details=f"Action {request.status} by user"
    )

    return {
        "message": f"Action {request.status.lower()} successfully",
        "customer_id": customer_id,
        "approval_status": request.status
    }


# Execute approved action
@app.post("/actions/{customer_id}/execute")
def execute_action(customer_id: str):

    actions = load_actions()

    matching_customer = (
        actions["customer_id"] == customer_id
    )

    if not matching_customer.any():
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    if "execution_status" not in actions.columns:
        actions["execution_status"] = "Not Executed"

    if "execution_updated_at" not in actions.columns:
        actions["execution_updated_at"] = ""

    row = actions.loc[
        matching_customer
    ].iloc[0]

    if row["approval_status"] != "Approved":
        raise HTTPException(
            status_code=400,
            detail="Only approved actions can be executed"
        )

    if row["execution_status"] == "Executed":
        raise HTTPException(
            status_code=400,
            detail="Action has already been executed"
        )

    timestamp = datetime.now().astimezone().isoformat(
        timespec="seconds"
    )

    actions.loc[
        matching_customer,
        "execution_status"
    ] = "Executed"

    actions.loc[
        matching_customer,
        "execution_updated_at"
    ] = timestamp

    save_actions(actions)

    row = actions.loc[
        matching_customer
    ].iloc[0]

    # Permanent audit logging
    log_event(
        customer_id=customer_id,
        name=row["name"],
        event="Action Executed",
        action=row["recommended_action"],
        priority=row["priority"],
        details="Execution simulated. No real message was sent."
    )

    return {
        "message": "Action executed successfully",
        "customer_id": customer_id,
        "execution_status": "Executed",
        "execution_updated_at": timestamp,
        "note": "Execution simulated. No real customer message was sent."
    }


# Current action history (existing frontend endpoint)
@app.get("/action-history")
def get_action_history():

    actions = load_actions()

    completed = actions[
        actions["approval_status"].isin(
            ["Approved", "Rejected"]
        )
    ].copy()

    if "action_updated_at" not in completed.columns:
        completed["action_updated_at"] = ""

    if "execution_status" not in completed.columns:
        completed["execution_status"] = "Not Executed"

    if "execution_updated_at" not in completed.columns:
        completed["execution_updated_at"] = ""

    completed = completed.sort_values(
        by="action_updated_at",
        ascending=False
    )

    return {
        "total_completed": len(completed),
        "approved": int(
            (completed["approval_status"] == "Approved").sum()
        ),
        "rejected": int(
            (completed["approval_status"] == "Rejected").sum()
        ),
        "executed": int(
            (
                actions.get(
                    "execution_status",
                    pd.Series(
                        ["Not Executed"] * len(actions)
                    )
                ) == "Executed"
            ).sum()
        ),
        "history": completed.fillna("").to_dict(
            orient="records"
        )
    }


# Permanent audit log
@app.get("/audit-log")
def get_audit_log():

    history = get_history()

    if history.empty:
        return {
            "total_events": 0,
            "events": []
        }

    history = history.sort_values(
        by="timestamp",
        ascending=False
    )

    return {
        "total_events": len(history),
        "events": history.fillna("").to_dict(
            orient="records"
        )
    }
