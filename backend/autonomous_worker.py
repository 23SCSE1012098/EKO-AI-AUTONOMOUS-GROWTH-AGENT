
import pandas as pd
from pathlib import Path

from backend.recommendations import generate_recommendations
from backend.action_logger import log_event


BASE_DIR = Path(__file__).resolve().parent.parent

CUSTOMERS_FILE = BASE_DIR / "data" / "customers.csv"
ACTIONS_FILE = BASE_DIR / "data" / "action_plan.csv"
BACKUP_FILE = BASE_DIR / "data" / "action_plan_backup.csv"

CURRENT_DATE = pd.Timestamp("2026-11-28")


def get_previous_value(previous_actions, customer_id, column, default):

    if customer_id in previous_actions.index:
        if column in previous_actions.columns:
            value = previous_actions.at[customer_id, column]

            if pd.notna(value):
                return value

    return default


def run_worker():

    print("\n===== EKO AI AUTONOMOUS WORKER =====")

    # 1. Load customers
    customers = pd.read_csv(
        CUSTOMERS_FILE,
        dtype={"customer_id": str}
    )

    customers["purchase_date"] = pd.to_datetime(
        customers["purchase_date"]
    )

    # 2. Load previous action plan
    if ACTIONS_FILE.exists():

        previous_actions = pd.read_csv(
            ACTIONS_FILE,
            dtype={"customer_id": str}
        )

        previous_actions = previous_actions.drop_duplicates(
            subset=["customer_id"],
            keep="last"
        )

        previous_actions.to_csv(
            BACKUP_FILE,
            index=False
        )

        previous_actions = previous_actions.set_index(
            "customer_id"
        )

    else:

        previous_actions = pd.DataFrame()
        previous_actions.index.name = "customer_id"

    # 3. Generate recommendations
    analysis = generate_recommendations(
        customers,
        CURRENT_DATE
    )

    status_defaults = {
        "approval_status": "Pending",
        "action_updated_at": "",
        "execution_status": "Not Executed",
        "execution_updated_at": ""
    }

    for column, default in status_defaults.items():
        analysis[column] = default

    preserved_count = 0
    reset_count = 0
    logged_count = 0

    # 4. Compare previous actions
    for index, row in analysis.iterrows():

        customer_id = str(row["customer_id"])

        previous_action = get_previous_value(
            previous_actions,
            customer_id,
            "recommended_action",
            None
        )

        previous_purchase_count = get_previous_value(
            previous_actions,
            customer_id,
            "purchase_count",
            None
        )

        previous_last_purchase = get_previous_value(
            previous_actions,
            customer_id,
            "last_purchase",
            None
        )

        new_purchase = (
            previous_purchase_count is not None
            and int(previous_purchase_count)
            != int(row["purchase_count"])
        )

        new_purchase_date = (
            previous_last_purchase is not None
            and pd.notna(previous_last_purchase)
            and pd.Timestamp(previous_last_purchase)
            != pd.Timestamp(row["last_purchase"])
        )

        recommendation_changed = (
            previous_action is not None
            and previous_action != row["recommended_action"]
        )

        activity_changed = new_purchase or new_purchase_date

        # 5. Preserve unchanged records
        if (
            previous_action == row["recommended_action"]
            and not activity_changed
        ):

            for column, default in status_defaults.items():

                analysis.at[index, column] = get_previous_value(
                    previous_actions,
                    customer_id,
                    column,
                    default
                )

            preserved_count += 1

        else:

            # Reset approval for new/updated recommendations
            analysis.at[index, "approval_status"] = "Pending"
            analysis.at[index, "action_updated_at"] = ""
            analysis.at[index, "execution_status"] = "Not Executed"
            analysis.at[index, "execution_updated_at"] = ""

            reset_count += 1

            # 6. Record event in permanent history
            if previous_action is None:

                event_name = "Recommendation Generated"

            elif recommendation_changed:

                event_name = "Recommendation Updated"

            elif activity_changed:

                event_name = "Customer Activity Updated"

            else:

                event_name = "Recommendation Generated"

            log_event(
                customer_id=customer_id,
                name=row["name"],
                event=event_name,
                action=row["recommended_action"],
                priority=row["priority"],
                details=row["decision_reason"]
            )

            logged_count += 1

    # 7. Save action plan
    analysis.to_csv(
        ACTIONS_FILE,
        index=False
    )

    # 8. Display results
    print("\nCustomers analysed:", len(analysis))
    print("Actions generated:", len(analysis))
    print("Statuses preserved:", preserved_count)
    print("Statuses reset:", reset_count)
    print("History events recorded:", logged_count)

    print("\nUPDATED ACTION PLAN\n")

    for _, row in analysis.iterrows():

        print("Customer:", row["name"])
        print("Action:", row["recommended_action"])
        print("Priority:", row["priority"])
        print("Approval:", row["approval_status"])
        print("Execution:", row["execution_status"])
        print("-" * 40)

    print("\nAction plan saved successfully!")
    print("===== WORKER COMPLETED =====")


if __name__ == "__main__":
    run_worker()
