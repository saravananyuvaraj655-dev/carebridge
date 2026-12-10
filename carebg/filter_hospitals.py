import pandas as pd

# ==========================================
# 1. LOAD COMPLETE TAMIL NADU DATASET
# ==========================================

df = pd.read_csv("tamil_nadu_hospitals.csv")

print("Original dataset shape:", df.shape)

print("\nAvailable columns:")
print(df.columns.tolist())


# ==========================================
# 2. CLEAN COLUMN NAMES
# ==========================================

df.columns = df.columns.str.strip().str.lower()


# ==========================================
# 3. FILTER COIMBATORE DISTRICT
# ==========================================

df["district"] = df["district"].astype(str).str.strip()

coimbatore_df = df[
    df["district"].str.lower() == "coimbatore"
].copy()

print("\nCoimbatore records:", len(coimbatore_df))


# ==========================================
# 4. CLEAN GPS COORDINATES
# ==========================================

coimbatore_df["latitude"] = pd.to_numeric(
    coimbatore_df["latitude"],
    errors="coerce"
)

coimbatore_df["longitude"] = pd.to_numeric(
    coimbatore_df["longitude"],
    errors="coerce"
)

coimbatore_df = coimbatore_df.dropna(
    subset=["latitude", "longitude"]
)

# Validate coordinate ranges
coimbatore_df = coimbatore_df[
    coimbatore_df["latitude"].between(-90, 90)
    &
    coimbatore_df["longitude"].between(-180, 180)
]


# ==========================================
# 5. REMOVE DUPLICATE FACILITIES
# ==========================================

coimbatore_df = coimbatore_df.drop_duplicates(
    subset=["facility_name", "latitude", "longitude"]
)


# ==========================================
# 6. DISPLAY FILTERED DATA
# ==========================================

print("\nCoimbatore Hospital Dataset:")
print(
    coimbatore_df[
        [
            "facility_name",
            "facility_type",
            "district",
            "pincode",
            "latitude",
            "longitude"
        ]
    ].to_string(index=False)
)


# ==========================================
# 7. SAVE FILTERED DATASET
# ==========================================

coimbatore_df.to_csv(
    "coimbatore_hospitals.csv",
    index=False
)

print("\n================================")
print("FILTERING COMPLETED")
print("Total records:", len(coimbatore_df))
print("Output: coimbatore_hospitals.csv")
print("================================")