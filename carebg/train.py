import warnings
warnings.filterwarnings("ignore")

import os
import joblib
import numpy as np
import pandas as pd

from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

from xgboost import XGBClassifier

# =====================================================
# Load Dataset
# =====================================================

DATASET_PATH = "Training.csv"

df = pd.read_csv(DATASET_PATH)

print("=" * 60)
print("DATASET LOADED")
print("=" * 60)

print("Shape :", df.shape)

# =====================================================
# Remove Duplicate Rows
# =====================================================

duplicates = df.duplicated().sum()

print("\nDuplicate Rows :", duplicates)

df = df.drop_duplicates()

print("Shape After Removing Duplicates :", df.shape)

# =====================================================
# Missing Values
# =====================================================

print("\nChecking Missing Values...")

missing = df.isnull().sum().sum()

print("Total Missing Values :", missing)

if missing > 0:

    df.fillna(0, inplace=True)

# =====================================================
# Features and Target
# =====================================================

X = df.drop("prognosis", axis=1)

y = df["prognosis"]

print("\nNumber of Symptoms :", X.shape[1])

print("Number of Diseases :", y.nunique())

# =====================================================
# Save Feature Names
# =====================================================

feature_columns = X.columns.tolist()

os.makedirs("models", exist_ok=True)

joblib.dump(
    feature_columns,
    "models/feature_columns.joblib"
)

# =====================================================
# Encode Target
# =====================================================

encoder = LabelEncoder()

y_encoded = encoder.fit_transform(y)

joblib.dump(
    encoder,
    "models/label_encoder.joblib"
)

print("\nLabel Encoding Completed")

# =====================================================
# Train Test Split
# =====================================================

X_train, X_test, y_train, y_test = train_test_split(

    X,
    y_encoded,

    test_size=0.20,

    random_state=42,

    stratify=y_encoded

)

print("\nTraining Samples :", len(X_train))
print("Testing Samples  :", len(X_test))

# =====================================================
# Train Model
# =====================================================

print("\nTraining XGBoost Model...")

model = XGBClassifier(

    objective="multi:softprob",

    eval_metric="mlogloss",

    n_estimators=300,

    learning_rate=0.05,

    max_depth=6,

    subsample=0.8,

    colsample_bytree=0.8,

    random_state=42,

    use_label_encoder=False

)

model.fit(X_train, y_train)

print("Training Completed")
# ============================================
# Training Accuracy
# ============================================

train_pred = model.predict(X_train)

train_accuracy = accuracy_score(y_train, train_pred)

print(f"\nTraining Accuracy : {train_accuracy*100:.2f}%")

# ============================================
# Testing Accuracy
# ============================================

test_pred = model.predict(X_test)

test_accuracy = accuracy_score(y_test, test_pred)

print(f"Testing Accuracy  : {test_accuracy*100:.2f}%")
# =====================================================
# Prediction
# =====================================================

pred = model.predict(X_test)

# =====================================================
# Accuracy
# =====================================================

accuracy = accuracy_score(y_test, pred)

print("\n" + "=" * 60)

print("MODEL ACCURACY")

print("=" * 60)

print(f"Accuracy : {accuracy*100:.2f}%")

# =====================================================
# Classification Report
# =====================================================

print("\nClassification Report")

print(

    classification_report(

        y_test,

        pred,

        target_names=encoder.classes_

    )

)

# =====================================================
# Confusion Matrix
# =====================================================

cm = confusion_matrix(y_test, pred)

print("\nConfusion Matrix Shape :", cm.shape)

# =====================================================
# Save Model
# =====================================================

joblib.dump(

    model,

    "models/disease_model.joblib"

)

print("\nModel Saved Successfully")

print("models/disease_model.joblib")

print("models/label_encoder.joblib")

print("models/feature_columns.joblib")

# =====================================================
# Feature Importance
# =====================================================

importance = pd.DataFrame({

    "Feature": X.columns,

    "Importance": model.feature_importances_

})

importance = importance.sort_values(

    by="Importance",

    ascending=False

)

print("\nTop 20 Important Symptoms")

print(

    importance.head(20)

)

importance.to_csv(

    "models/feature_importance.csv",

    index=False

)

print("\nFeature Importance Saved")

print("=" * 60)