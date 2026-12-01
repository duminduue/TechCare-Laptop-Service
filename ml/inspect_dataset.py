import pandas as pd
from pathlib import Path

# Dataset path
DATA_PATH = Path("data/OpenRepairData_v0.3_aggregate_202507.csv")

print("=" * 60)
print("TECHCARE - OPEN REPAIR DATASET INSPECTION")
print("=" * 60)

if not DATA_PATH.exists():
    print("\n❌ Dataset file not found!")
    print(f"Expected location: {DATA_PATH}")
    raise SystemExit

print("\n📂 Dataset found!")
print(f"File: {DATA_PATH}")

# Read dataset
print("\n⏳ Reading dataset...")

df = pd.read_csv(
    DATA_PATH,
    low_memory=False
)

print("✅ Dataset loaded successfully!")

# Basic information
print("\n" + "=" * 60)
print("1. DATASET SIZE")
print("=" * 60)

print(f"Rows    : {len(df):,}")
print(f"Columns : {len(df.columns)}")

# Column names
print("\n" + "=" * 60)
print("2. COLUMN NAMES")
print("=" * 60)

for i, column in enumerate(df.columns, start=1):
    print(f"{i:02d}. {column}")

# Data types
print("\n" + "=" * 60)
print("3. DATA TYPES")
print("=" * 60)

print(df.dtypes)

# Missing values
print("\n" + "=" * 60)
print("4. MISSING VALUES")
print("=" * 60)

missing = df.isnull().sum()

for column, count in missing.items():
    if count > 0:
        percentage = (count / len(df)) * 100
        print(f"{column}: {count:,} ({percentage:.2f}%)")

# Laptop filtering
print("\n" + "=" * 60)
print("5. LAPTOP RECORDS")
print("=" * 60)

# Search all text columns for laptop-related records
text_columns = df.select_dtypes(include=["object"]).columns

laptop_mask = pd.Series(False, index=df.index)

for column in text_columns:
    laptop_mask = laptop_mask | (
        df[column]
        .fillna("")
        .astype(str)
        .str.lower()
        .str.contains("laptop", na=False)
    )

laptop_df = df[laptop_mask].copy()

print(f"Potential laptop records: {len(laptop_df):,}")

# Show first records
print("\n" + "=" * 60)
print("6. SAMPLE LAPTOP RECORDS")
print("=" * 60)

if len(laptop_df) > 0:
    print(laptop_df.head(10).to_string(index=False))
else:
    print("No laptop records found.")

# Save laptop subset
output_path = Path("data/laptop_repairs_raw.csv")

if len(laptop_df) > 0:
    laptop_df.to_csv(output_path, index=False)

    print("\n" + "=" * 60)
    print("7. LAPTOP DATA SAVED")
    print("=" * 60)

    print(f"✅ Saved to: {output_path}")
    print(f"Records  : {len(laptop_df):,}")

print("\n" + "=" * 60)
print("INSPECTION COMPLETE")
print("=" * 60)