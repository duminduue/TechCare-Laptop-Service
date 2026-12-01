import csv
import math
import pickle
import re
import random

from pathlib import Path
from collections import Counter, defaultdict


# ============================================================
# TECHCARE
# REAL OPENREPAIR MACHINE LEARNING MODEL
#
# Input:
#   Brand + Problem
#
# Target:
#   Repair Status
#
# Algorithm:
#   TF-IDF + Multinomial Naive Bayes
#
# No scikit-learn
# No scipy
# No numpy
# ============================================================


DATA_PATH = Path("data/laptop_repairs_raw.csv")
MODEL_DIR = Path("models")
MODEL_PATH = MODEL_DIR / "repair_status_model.pkl"

MODEL_DIR.mkdir(exist_ok=True)


print("=" * 70)
print("TECHCARE - REAL REPAIR STATUS ML MODEL")
print("TF-IDF + MULTINOMIAL NAIVE BAYES")
print("=" * 70)


# ============================================================
# TEXT CLEANING
# ============================================================

def clean_text(text):
    text = str(text).lower()

    # Replace non-English/special characters with spaces
    text = re.sub(r"[^a-z0-9\s]", " ", text)

    # Remove extra spaces
    text = re.sub(r"\s+", " ", text).strip()

    return text


# ============================================================
# TOKENIZATION
# ============================================================

def tokenize(text):
    words = clean_text(text).split()

    # Remove extremely short tokens
    words = [
        word for word in words
        if len(word) >= 2
    ]

    return words


# ============================================================
# CREATE TEXT FEATURES
# ============================================================

def create_text(brand, problem):
    return (
        "brand " +
        clean_text(brand) +
        " problem " +
        clean_text(problem)
    )


# ============================================================
# LOAD DATASET
# ============================================================

print("\n[1/9] Loading real OpenRepair dataset...")

if not DATA_PATH.exists():
    print("\nERROR: Dataset not found!")
    print(f"Expected: {DATA_PATH}")
    raise SystemExit

records = []

with open(
    DATA_PATH,
    "r",
    encoding="utf-8-sig",
    newline=""
) as file:

    reader = csv.DictReader(file)

    for row in reader:

        product_category = (
            row.get("product_category", "")
            .strip()
            .lower()
        )

        brand = (
            row.get("brand", "")
            .strip()
        )

        problem = (
            row.get("problem", "")
            .strip()
        )

        repair_status = (
            row.get("repair_status", "")
            .strip()
        )

        # Keep actual laptop records only
        if product_category != "laptop":
            continue

        # Problem is required
        if not problem:
            continue

        # Target is required
        if not repair_status:
            continue

        # Create ML text
        text = create_text(
            brand,
            problem
        )

        records.append({
            "text": text,
            "brand": brand,
            "problem": problem,
            "label": repair_status
        })


print(f"Usable laptop records: {len(records):,}")


# ============================================================
# REMOVE DUPLICATES
# ============================================================

print("\n[2/9] Removing duplicate records...")

unique = {}

for record in records:

    key = (
        record["text"],
        record["label"]
    )

    unique[key] = record

records = list(unique.values())

print(f"Records after deduplication: {len(records):,}")


# ============================================================
# CLASS DISTRIBUTION
# ============================================================

print("\n[3/9] Repair status distribution")
print("-" * 70)

class_counts = Counter(
    record["label"]
    for record in records
)

for label, count in class_counts.most_common():

    percentage = (
        count / len(records)
    ) * 100

    print(
        f"{label:20} "
        f"{count:6,} "
        f"({percentage:6.2f}%)"
    )


# ============================================================
# TRAIN / TEST SPLIT
# ============================================================

print("\n[4/9] Creating train/test split...")

random.seed(42)

# Group records by label
by_label = defaultdict(list)

for record in records:
    by_label[record["label"]].append(record)


train_records = []
test_records = []


# Stratified split
for label, items in by_label.items():

    random.shuffle(items)

    test_size = max(
        1,
        int(len(items) * 0.20)
    )

    test_records.extend(
        items[:test_size]
    )

    train_records.extend(
        items[test_size:]
    )


random.shuffle(train_records)
random.shuffle(test_records)


print(
    f"Training records: {len(train_records):,}"
)

print(
    f"Testing records : {len(test_records):,}"
)


# ============================================================
# BUILD DOCUMENT FREQUENCY
# ============================================================

print("\n[5/9] Building TF-IDF vocabulary...")

document_frequency = Counter()

for record in train_records:

    tokens = set(
        tokenize(record["text"])
    )

    for token in tokens:
        document_frequency[token] += 1


total_documents = len(train_records)


# Keep words appearing in at least 2 documents
vocabulary = {
    token
    for token, count in document_frequency.items()
    if count >= 2
}


print(
    f"Vocabulary size: {len(vocabulary):,}"
)


# ============================================================
# CALCULATE IDF
# ============================================================

idf = {}

for token in vocabulary:

    df = document_frequency[token]

    idf[token] = math.log(
        (total_documents + 1)
        /
        (df + 1)
    ) + 1


# ============================================================
# TF-IDF VECTOR
# ============================================================

def tfidf_vector(text):

    tokens = tokenize(text)

    term_frequency = Counter(tokens)

    vector = {}

    for token, count in term_frequency.items():

        if token not in vocabulary:
            continue

        # Log-scaled TF
        tf = 1 + math.log(count)

        vector[token] = (
            tf * idf[token]
        )

    return vector


# ============================================================
# TRAIN NAIVE BAYES
# ============================================================

print("\n[6/9] Training Multinomial Naive Bayes...")

class_document_counts = Counter()

class_word_counts = defaultdict(Counter)

class_total_words = Counter()

for record in train_records:

    label = record["label"]

    class_document_counts[label] += 1

    vector = tfidf_vector(
        record["text"]
    )

    for token, value in vector.items():

        class_word_counts[label][token] += value

        class_total_words[label] += value


classes = sorted(
    class_document_counts.keys()
)

print(
    f"Number of classes: {len(classes)}"
)

print(
    "Classes:",
    ", ".join(classes)
)


# ============================================================
# PREDICTION FUNCTION
# ============================================================

def predict(text):

    vector = tfidf_vector(text)

    total_training_documents = sum(
        class_document_counts.values()
    )

    scores = {}

    # Small smoothing value
    alpha = 1.0

    vocabulary_size = len(vocabulary)

    for label in classes:

        class_docs = (
            class_document_counts[label]
        )

        # Log prior probability
        log_probability = math.log(
            class_docs
            /
            total_training_documents
        )

        denominator = (
            class_total_words[label]
            +
            alpha * vocabulary_size
        )

        for token, value in vector.items():

            word_count = (
                class_word_counts[label]
                .get(token, 0)
            )

            probability = (
                word_count + alpha
            ) / denominator

            log_probability += (
                value *
                math.log(probability)
            )

        scores[label] = log_probability

    # Highest score
    prediction = max(
        scores,
        key=scores.get
    )

    return prediction, scores


# ============================================================
# EVALUATION
# ============================================================

print("\n[7/9] Evaluating model...")

actual = []
predicted = []

for record in test_records:

    prediction, _ = predict(
        record["text"]
    )

    actual.append(
        record["label"]
    )

    predicted.append(
        prediction
    )


# Accuracy
correct = sum(
    1
    for a, p in zip(actual, predicted)
    if a == p
)

accuracy = (
    correct /
    len(actual)
)


# ============================================================
# PRECISION / RECALL / F1
# ============================================================

metrics = {}

for label in classes:

    true_positive = 0
    false_positive = 0
    false_negative = 0

    for a, p in zip(actual, predicted):

        if a == label and p == label:
            true_positive += 1

        elif a != label and p == label:
            false_positive += 1

        elif a == label and p != label:
            false_negative += 1

    if (
        true_positive +
        false_positive
    ) > 0:

        precision = (
            true_positive
            /
            (
                true_positive
                +
                false_positive
            )
        )

    else:
        precision = 0

    if (
        true_positive +
        false_negative
    ) > 0:

        recall = (
            true_positive
            /
            (
                true_positive
                +
                false_negative
            )
        )

    else:
        recall = 0

    if precision + recall > 0:

        f1 = (
            2 *
            precision *
            recall
            /
            (precision + recall)
        )

    else:
        f1 = 0

    metrics[label] = {
        "precision": precision,
        "recall": recall,
        "f1": f1,
        "support": sum(
            1
            for a in actual
            if a == label
        )
    }


# ============================================================
# RESULTS
# ============================================================

print("\n" + "=" * 70)
print("MODEL RESULTS")
print("=" * 70)

print(
    f"\nAccuracy: {accuracy * 100:.2f}%"
)

print("\nClassification Report:")
print("-" * 70)

print(
    f"{'Class':20}"
    f"{'Precision':>12}"
    f"{'Recall':>12}"
    f"{'F1':>12}"
    f"{'Support':>12}"
)

print("-" * 70)

for label in classes:

    m = metrics[label]

    print(
        f"{label:20}"
        f"{m['precision'] * 100:11.2f}%"
        f"{m['recall'] * 100:11.2f}%"
        f"{m['f1'] * 100:11.2f}%"
        f"{m['support']:12,}"
    )


# Macro F1
macro_f1 = sum(
    m["f1"]
    for m in metrics.values()
) / len(metrics)


print("-" * 70)

print(
    f"Macro F1: {macro_f1 * 100:.2f}%"
)


# ============================================================
# CONFUSION MATRIX
# ============================================================

print("\nConfusion Matrix:")
print("-" * 70)

print(
    f"{'Actual / Predicted':20}",
    end=""
)

for label in classes:
    print(
        f"{label[:12]:>14}",
        end=""
    )

print()

for actual_label in classes:

    print(
        f"{actual_label:20}",
        end=""
    )

    for predicted_label in classes:

        count = sum(
            1
            for a, p in zip(
                actual,
                predicted
            )
            if (
                a == actual_label
                and
                p == predicted_label
            )
        )

        print(
            f"{count:14,}",
            end=""
        )

    print()


# ============================================================
# SAVE MODEL
# ============================================================

print("\n[8/9] Saving trained model...")

model_data = {
    "algorithm": "TF-IDF + Multinomial Naive Bayes",
    "classes": classes,
    "vocabulary": vocabulary,
    "idf": idf,
    "class_document_counts": dict(
        class_document_counts
    ),
    "class_word_counts": {
        label: dict(
            counts
        )
        for label, counts
        in class_word_counts.items()
    },
    "class_total_words": dict(
        class_total_words
    ),
    "accuracy": accuracy,
    "macro_f1": macro_f1,
    "training_records": len(train_records),
    "testing_records": len(test_records)
}


with open(
    MODEL_PATH,
    "wb"
) as file:

    pickle.dump(
        model_data,
        file
    )


# ============================================================
# FINAL
# ============================================================

print(
    f"\nModel saved to:"
)

print(
    MODEL_PATH
)

print("\n" + "=" * 70)
print("REAL ML MODEL TRAINING COMPLETE!")
print("=" * 70)

print(
    "\nAlgorithm : TF-IDF + Multinomial Naive Bayes"
)

print(
    f"Training  : {len(train_records):,} records"
)

print(
    f"Testing   : {len(test_records):,} records"
)

print(
    f"Accuracy  : {accuracy * 100:.2f}%"
)

print(
    f"Macro F1  : {macro_f1 * 100:.2f}%"
)

print("=" * 70)