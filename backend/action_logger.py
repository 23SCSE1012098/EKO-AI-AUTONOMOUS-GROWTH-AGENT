
import pandas as pd
from pathlib import Path
from datetime import datetime
import uuid


# Project path
BASE_DIR = Path(__file__).resolve().parent.parent

HISTORY_FILE = BASE_DIR / "data" / "action_history.csv"


def log_event(
    customer_id,
    name,
    event,
    action="",
    priority="",
    details=""
):
    """
    Append an event to permanent action history.
    """

    timestamp = datetime.now().astimezone().isoformat(
        timespec="seconds"
    )

    event_record = {
        "event_id": str(uuid.uuid4()),
        "timestamp": timestamp,
        "customer_id": str(customer_id),
        "name": name,
        "event": event,
        "action": action,
        "priority": priority,
        "details": details
    }

    # Create file if it doesn't exist
    if not HISTORY_FILE.exists():

        pd.DataFrame(
            [event_record]
        ).to_csv(
            HISTORY_FILE,
            index=False
        )

    else:

        pd.DataFrame(
            [event_record]
        ).to_csv(
            HISTORY_FILE,
            mode="a",
            header=False,
            index=False
        )

    print(
        f"History recorded: {event} - {name}"
    )


def get_history():

    if not HISTORY_FILE.exists():
        return pd.DataFrame()

    return pd.read_csv(
        HISTORY_FILE,
        dtype={"customer_id": str}
    )
