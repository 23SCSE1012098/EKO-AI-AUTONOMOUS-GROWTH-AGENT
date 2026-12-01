
import pandas as pd

# Load customer data
df = pd.read_csv("../data/customers.csv")

# Convert purchase date into datetime
df["purchase_date"] = pd.to_datetime(df["purchase_date"])

# Current date for analysis
current_date = pd.Timestamp("2026-11-28")

# Calculate customer-level metrics
analysis = df.groupby(["customer_id", "name"]).agg(
    total_purchases=("amount", "count"),
    total_spending=("amount", "sum"),
    average_spending=("amount", "mean"),
    last_purchase=("purchase_date", "max")
).reset_index()

# Calculate days since last purchase
analysis["days_inactive"] = (
    current_date - analysis["last_purchase"]
).dt.days

# Classify customers
def classify_customer(days):
    if days <= 30:
        return "Active"
    elif days <= 60:
        return "Declining"
    else:
        return "Inactive"

analysis["status"] = analysis["days_inactive"].apply(
    classify_customer
)

# Display results
print("\nCUSTOMER ANALYSIS")
print(analysis.to_string(index=False))
