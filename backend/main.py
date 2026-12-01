
import pandas as pd

# Load customer dataset
df = pd.read_csv("../data/customers.csv")

# Display first 5 records
print("\nCUSTOMER DATA")
print(df.head())

# Total purchase records
print("\nTotal Purchase Records:", len(df))

# Total unique customers
print("Total Customers:", df["customer_id"].nunique())

# Total revenue
print("Total Revenue:", df["amount"].sum())

# Average purchase amount
print("Average Purchase:", df["amount"].mean())
