
import pandas as pd

df = pd.read_csv("../data/customers.csv")

df["purchase_date"] = pd.to_datetime(df["purchase_date"])

current_date = pd.Timestamp("2026-11-28")

analysis = df.groupby(["customer_id", "name"]).agg(
    total_spending=("amount", "sum"),
    last_purchase=("purchase_date", "max")
).reset_index()

analysis["days_inactive"] = (
    current_date - analysis["last_purchase"]
).dt.days


def generate_message(row):

    name = row["name"]

    if row["days_inactive"] > 60:
        return (
            f"Hello {name}! We miss you. "
            "Visit our shop and enjoy a special offer "
            "on your next purchase."
        )

    elif row["days_inactive"] > 30:
        return (
            f"Hello {name}! It's been a while. "
            "We have some exciting products for you. "
            "Visit us and get a special discount."
        )

    elif row["total_spending"] > 5000:
        return (
            f"Hello {name}! Thank you for being "
            "a valued customer. Enjoy exclusive "
            "loyalty benefits on your next purchase."
        )

    else:
        return (
            f"Hello {name}! Thank you for shopping "
            "with us. We look forward to seeing you again."
        )


analysis["message"] = analysis.apply(
    generate_message, axis=1
)

print("\nPERSONALIZED CUSTOMER MESSAGES")

for _, row in analysis.iterrows():
    print("\nCustomer:", row["name"])
    print("Message:", row["message"])
