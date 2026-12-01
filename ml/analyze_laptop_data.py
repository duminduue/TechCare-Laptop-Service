import pandas as pd

DATA_PATH = "data/laptop_repairs_raw.csv"

print("=" * 70)
print("TECHCARE - LAPTOP REPAIR DATA ANALYSIS")
print("=" * 70)

print("\nLoading laptop dataset...")

df = pd.read_csv(DATA_PATH, low_memory=False)

print(f"\nTotal laptop records: {len(df):,}")
print(f"Total columns: {len(df.columns)}")

print("\n" + "=" * 70)
print("1. COLUMN NAMES")
print("=" * 70)

for i, col in enumerate(df.columns, 1):
    print(f"{i:02d}. {col}")

print("\n" + "=" * 70)
print("2. NON-NULL VALUES")
print("=" * 70)

for col in df.columns:
    non_null = df[col].notna().sum()
    percentage = (non_null / len(df)) * 100
    print(f"{col}: {non_null:,} ({percentage:.1f}%)")

print("\n" + "=" * 70)
print("3. SAMPLE RECORDS")
print("=" * 70)

print(df.head(5).to_string(index=False))

print("\n" + "=" * 70)
print("4. POSSIBLE FAULT / PROBLEM COLUMNS")
print("=" * 70)

keywords = [
    "problem",
    "fault",
    "issue",
    "symptom",
    "description",
    "repair",
    "diagnosis",
    "status",
    "type",
    "category"
]

for col in df.columns:
    col_lower = col.lower()

    if any(keyword in col_lower for keyword in keywords):
        print(f"\nCOLUMN: {col}")

        print(
            df[col]
            .dropna()
            .astype(str)
            .value_counts()
            .head(15)
            .to_string()
        )

print("\n" + "=" * 70)
print("ANALYSIS COMPLETE")
print("=" * 70)