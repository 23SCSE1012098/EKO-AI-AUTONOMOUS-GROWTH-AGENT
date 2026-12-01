
import pandas as pd
import uuid

from backend.action_logger import HISTORY_FILE

BASE_DIR = HISTORY_FILE.parent
ACTIONS_FILE = BASE_DIR / "action_plan.csv"

CUSTOMER_ID = "C003"
EVENT_NAME = "Action Executed"


def backfill_priya_event():

    # Verify original action record
    actions = pd.read_csv(
        ACTIONS_FILE,
        dtype={"customer_id": str}
    )

    customer = actions[
        actions["customer_id"] == CUSTOMER_ID
    ]

    if customer.empty:
        print("Customer C003 not found.")
        return

    row = customer.iloc[0]

    if row["approval_status"] != "Approved":
        print("Priya's action is not approved.")
        return

    if row["execution_status"] != "Executed":
        print("Priya's action is not executed.")
        return

    original_timestamp = row["execution_updated_at"]

    # Read existing audit events
    if HISTORY_FILE.exists():
        history = pd.read_csv(
            HISTORY_FILE,
            dtype={"customer_id": str}
        )
    else:
        history = pd.DataFrame()

    # Prevent duplicate event
    if not history.empty:
        duplicate = history[
            (history["customer_id"] == CUSTOMER_ID) &
            (history["event"] == EVENT_NAME)
        ]

        if not duplicate.empty:
            print("Priya's execution event already exists.")
            return

    # Create historical event
    event_record = {
        "event_id": str(uuid.uuid4()),
        "timestamp": original_timestamp,
        "customer_id": CUSTOMER_ID,
        "name": row["name"],
        "event": EVENT_NAME,
        "action": row["recommended_action"],
        "priority": row["priority"],
        "details": (
            "Execution simulated. "
            "No real message was sent."
        )
    }

    pd.DataFrame([event_record]).to_csv(
        HISTORY_FILE,
        mode="a",
        header=not HISTORY_FILE.exists(),
        index=False
    )

    print("Historical audit event added successfully.")
    print(event_record)


if __name__ == "__main__":
    backfill_priya_event()
