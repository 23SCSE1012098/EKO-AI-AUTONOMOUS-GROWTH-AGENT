import pandas as pd


def analyze_customers(customers_df, current_date=None):
    """
    Analyse customer purchase behaviour.
    """

    if current_date is None:
        current_date = pd.Timestamp.today().normalize()
    else:
        current_date = pd.Timestamp(current_date)

    customers_df = customers_df.copy()

    customers_df["purchase_date"] = pd.to_datetime(
        customers_df["purchase_date"]
    )

    analysis = customers_df.groupby(
        ["customer_id", "name"]
    ).agg(
        purchase_count=("amount", "count"),
        total_spending=("amount", "sum"),
        average_purchase=("amount", "mean"),
        last_purchase=("purchase_date", "max")
    ).reset_index()

    analysis["days_inactive"] = (
        current_date - analysis["last_purchase"]
    ).dt.days

    analysis["average_purchase"] = (
        analysis["average_purchase"].round(2)
    )

    analysis["customer_status"] = analysis["days_inactive"].apply(
        get_customer_status
    )

    return analysis


def get_customer_status(days_inactive):

    if days_inactive <= 30:
        return "Active"

    elif days_inactive <= 60:
        return "Declining"

    return "Inactive"


def decide_action(row):
    """
    Decide the next action using customer behaviour.
    """

    days_inactive = row["days_inactive"]
    purchases = row["purchase_count"]
    spending = row["total_spending"]

    # Rule 1: Customer has been inactive for a long time
    if days_inactive > 60:
        return (
            "Win-back campaign with special discount",
            "High",
            "Customer has not purchased for more than 60 days."
        )

    # Rule 2: Customer activity is declining
    elif days_inactive > 30:
        return (
            "Send personalized re-engagement reminder",
            "Medium",
            "Customer activity has declined recently."
        )

    # Rule 3: High-value customer
    elif spending >= 5000 and purchases >= 3:
        return (
            "Offer loyalty rewards and exclusive benefits",
            "Medium",
            "Customer has made multiple purchases and has high spending."
        )

    # Rule 4: Customer has very few purchases
    elif purchases <= 2:
        return (
            "Encourage another purchase with a personalized offer",
            "Low",
            "Customer has a low purchase frequency."
        )

    # Rule 5: Regular customer
    else:
        return (
            "Offer a repeat purchase promotion",
            "Low",
            "Customer is active and can be encouraged to purchase again."
        )


def generate_message(row):

    name = row["name"]
    action = row["recommended_action"]

    if "Win-back" in action:
        return (
            f"Hello {name}! We miss you. "
            "Come back and enjoy a special offer on your next purchase."
        )

    elif "re-engagement" in action:
        return (
            f"Hello {name}! It has been a while since your last purchase. "
            "Visit us again and explore our latest offers."
        )

    elif "loyalty" in action:
        return (
            f"Hello {name}! Thank you for being a valued customer. "
            "Enjoy exclusive loyalty benefits on your next purchase."
        )

    elif "Encourage" in action:
        return (
            f"Hello {name}! Thank you for shopping with us. "
            "Make another purchase and enjoy our latest offers."
        )

    return (
        f"Hello {name}! Thank you for your continued support. "
        "Check out our latest products and offers."
    )


def generate_recommendations(customers_df, current_date=None):
    """
    Complete customer analysis and recommendation generation.
    """

    analysis = analyze_customers(customers_df, current_date)

    decisions = analysis.apply(
        decide_action,
        axis=1,
        result_type="expand"
    )

    decisions.columns = [
        "recommended_action",
        "priority",
        "decision_reason"
    ]

    analysis = pd.concat(
        [analysis, decisions],
        axis=1
    )

    analysis["message"] = analysis.apply(
        generate_message,
        axis=1
    )

    return analysis