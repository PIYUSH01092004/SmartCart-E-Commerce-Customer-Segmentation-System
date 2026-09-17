import os
import sys
import json
import joblib
import pandas as pd
import numpy as np

# Ensure UTF-8 output encoding for Windows terminal compatibility
if sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except AttributeError:
        pass

from flask import Flask, request, jsonify, send_from_directory, send_file
from flask_cors import CORS

app = Flask(__name__, static_folder="static", static_url_path="")
CORS(app)

# Create export directory for batch downloads
EXPORTS_DIR = os.path.join("static", "exports")
os.makedirs(EXPORTS_DIR, exist_ok=True)

# Load trained pipelines & metadata
print("Loading trained Scikit-Learn models and cluster metadata...")
scaler = joblib.load("models/scaler.joblib")
ohe = joblib.load("models/ohe.joblib")
pca = joblib.load("models/pca.joblib")
classifier = joblib.load("models/classifier.joblib")

with open("models/cluster_profiles.json", "r", encoding="utf-8") as f:
    cluster_metadata = json.load(f)

with open("models/dataset_points.json", "r", encoding="utf-8") as f:
    dataset_points = json.load(f)

print("Models loaded successfully!")

def safe_float(val, default=0.0):
    if pd.isna(val) or val is None or val == "":
        return float(default)
    try:
        return float(val)
    except:
        return float(default)

def safe_int(val, default=0):
    if pd.isna(val) or val is None or val == "":
        return int(default)
    try:
        return int(val)
    except:
        return int(default)

def preprocess_single_customer(data):
    """
    Transforms raw JSON input into model feature vector safely handling NaNs.
    """
    default_income = cluster_metadata.get("overall_avg_income", 52000)
    income = safe_float(data.get("Income"), default=default_income)
    year_birth = safe_int(data.get("Year_Birth"), default=1980)
    age = 2026 - year_birth
    
    recency = safe_float(data.get("Recency"), default=30)
    num_deals = safe_float(data.get("NumDealsPurchases"), default=2)
    num_web = safe_float(data.get("NumWebPurchases"), default=4)
    num_catalog = safe_float(data.get("NumCatalogPurchases"), default=2)
    num_store = safe_float(data.get("NumStorePurchases"), default=5)
    num_visits = safe_float(data.get("NumWebVisitsMonth"), default=5)
    complain = safe_int(data.get("Complain"), default=0)
    response = safe_int(data.get("Response"), default=0)
    
    mnt_wines = safe_float(data.get("MntWines"), default=100)
    mnt_fruits = safe_float(data.get("MntFruits"), default=20)
    mnt_meat = safe_float(data.get("MntMeatProducts"), default=50)
    mnt_fish = safe_float(data.get("MntFishProducts"), default=20)
    mnt_sweet = safe_float(data.get("MntSweetProducts"), default=20)
    mnt_gold = safe_float(data.get("MntGoldProds"), default=20)
    
    total_spending = mnt_wines + mnt_fruits + mnt_meat + mnt_fish + mnt_sweet + mnt_gold
    
    kidhome = safe_int(data.get("Kidhome"), default=0)
    teenhome = safe_int(data.get("Teenhome"), default=0)
    total_children = kidhome + teenhome
    
    tenure_days = safe_float(data.get("customer_tenure_days"), default=500)
    
    raw_edu = str(data.get("Education") or "Graduation")
    if raw_edu in ["Basic", "2n Cycle", "UnderGraduate"]:
        edu = "UnderGraduate"
    elif raw_edu in ["Master", "PhD", "PostGraduate"]:
        edu = "PostGraduate"
    else:
        edu = "Graduate"
        
    raw_marital = str(data.get("Marital_Status") or "Single")
    if raw_marital in ["Married", "Together", "Partner"]:
        living = "Partner"
    else:
        living = "Alone"
        
    num_features = {
        "Income": income,
        "Recency": recency,
        "NumDealsPurchases": num_deals,
        "NumWebPurchases": num_web,
        "NumCatalogPurchases": num_catalog,
        "NumStorePurchases": num_store,
        "NumWebVisitsMonth": num_visits,
        "Complain": complain,
        "Response": response,
        "Age": age,
        "customer_tenure_days": tenure_days,
        "Total_Spending": total_spending,
        "Total_Children": total_children
    }
    
    cat_df = pd.DataFrame([{"Education": edu, "Living_with": living}])
    enc_array = ohe.transform(cat_df)
    enc_df = pd.DataFrame(enc_array, columns=ohe.get_feature_names_out(["Education", "Living_with"]))
    
    num_df = pd.DataFrame([num_features])
    combined_df = pd.concat([num_df, enc_df], axis=1)
    
    feature_cols = cluster_metadata["feature_columns"]
    combined_df = combined_df.reindex(columns=feature_cols, fill_value=0)
    
    scaled_vector = scaler.transform(combined_df)
    pca_vector = pca.transform(scaled_vector)
    
    predicted_cluster = int(classifier.predict(pca_vector)[0])
    
    return predicted_cluster, pca_vector[0].tolist(), {
        "Age": age,
        "Income": income,
        "Total_Spending": total_spending,
        "Total_Children": total_children,
        "Education": edu,
        "Living_with": living
    }

def preprocess_batch_dataframe(df):
    """
    Vectorized batch prediction pipeline for fast processing of CSV datasets.
    """
    df_proc = df.copy()
    
    default_income = cluster_metadata.get("overall_avg_income", 52000)
    df_proc['Income'] = df_proc['Income'].fillna(default_income)
    
    if 'Year_Birth' in df_proc.columns:
        df_proc['Age'] = 2026 - df_proc['Year_Birth'].fillna(1980)
    elif 'Age' not in df_proc.columns:
        df_proc['Age'] = 45
        
    if 'Dt_Customer' in df_proc.columns:
        dt_col = pd.to_datetime(df_proc['Dt_Customer'], dayfirst=True, errors='coerce')
        ref_date = dt_col.max() if dt_col.notna().any() else pd.to_datetime('2026-01-01')
        df_proc['customer_tenure_days'] = (ref_date - dt_col).dt.days.fillna(500)
    elif 'customer_tenure_days' not in df_proc.columns:
        df_proc['customer_tenure_days'] = 500
        
    spending_cols = ['MntWines', 'MntFruits', 'MntMeatProducts', 'MntFishProducts', 'MntSweetProducts', 'MntGoldProds']
    for col in spending_cols:
        if col not in df_proc.columns:
            df_proc[col] = 0
        else:
            df_proc[col] = df_proc[col].fillna(0)
            
    df_proc['Total_Spending'] = df_proc[spending_cols].sum(axis=1)
    
    kid = df_proc['Kidhome'].fillna(0) if 'Kidhome' in df_proc.columns else 0
    teen = df_proc['Teenhome'].fillna(0) if 'Teenhome' in df_proc.columns else 0
    df_proc['Total_Children'] = kid + teen
    
    # Categoricals
    edu_raw = df_proc['Education'].fillna('Graduation') if 'Education' in df_proc.columns else pd.Series(['Graduation']*len(df_proc))
    edu_mapped = edu_raw.replace({
        'Basic': 'UnderGraduate', '2n Cycle': 'UnderGraduate',
        'Graduation': 'Graduate',
        'Master': 'PostGraduate', 'PhD': 'PostGraduate'
    })
    
    mar_raw = df_proc['Marital_Status'].fillna('Single') if 'Marital_Status' in df_proc.columns else pd.Series(['Single']*len(df_proc))
    living_mapped = mar_raw.replace({
        'Married': 'Partner', 'Together': 'Partner',
        'Single': 'Alone', 'Divorced': 'Alone',
        'Widow': 'Alone', 'Absurd': 'Alone', 'YOLO': 'Alone'
    })
    
    cat_df = pd.DataFrame({'Education': edu_mapped, 'Living_with': living_mapped})
    enc_array = ohe.transform(cat_df)
    enc_df = pd.DataFrame(enc_array, columns=ohe.get_feature_names_out(["Education", "Living_with"]), index=df_proc.index)
    
    num_cols = ['Income', 'Recency', 'NumDealsPurchases', 'NumWebPurchases', 'NumCatalogPurchases', 'NumStorePurchases', 'NumWebVisitsMonth', 'Complain', 'Response', 'Age', 'customer_tenure_days', 'Total_Spending', 'Total_Children']
    for col in num_cols:
        if col not in df_proc.columns:
            df_proc[col] = 0
        else:
            df_proc[col] = df_proc[col].fillna(0)
            
    combined_df = pd.concat([df_proc[num_cols], enc_df], axis=1)
    feature_cols = cluster_metadata["feature_columns"]
    combined_df = combined_df.reindex(columns=feature_cols, fill_value=0)
    
    scaled_vectors = scaler.transform(combined_df)
    pca_vectors = pca.transform(scaled_vectors)
    predicted_clusters = classifier.predict(pca_vectors)
    
    return [int(c) for c in predicted_clusters]

# --- API ROUTES ---

@app.route("/")
def index():
    return send_from_directory("static", "index.html")

@app.route("/api/health")
def health():
    return jsonify({
        "status": "online",
        "service": "SmartCart Customer Segmentation Backend",
        "samples_trained": cluster_metadata["total_samples"],
        "model": "AgglomerativeClustering + NearestCentroid Classifier"
    })

@app.route("/api/analytics")
def get_analytics():
    return jsonify({
        "metadata": cluster_metadata,
        "points": dataset_points
    })

@app.route("/api/predict", methods=["POST"])
def predict():
    try:
        data = request.json or {}
        cluster_id, pca_coords, summary = preprocess_single_customer(data)
        persona = cluster_metadata["personas"][str(cluster_id)]
        
        return jsonify({
            "success": True,
            "predicted_cluster": cluster_id,
            "pca_coordinates": [round(c, 4) for c in pca_coords],
            "persona": persona,
            "customer_summary": summary
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/api/batch-predict", methods=["POST"])
def batch_predict():
    try:
        if "file" not in request.files:
            return jsonify({"success": False, "error": "No file uploaded"}), 400
            
        file = request.files["file"]
        if file.filename == "":
            return jsonify({"success": False, "error": "Empty filename"}), 400
            
        df = pd.read_csv(file)
        
        # Fast Vectorized Batch Processing
        predicted_clusters = preprocess_batch_dataframe(df)
        
        cluster_names = []
        marketing_strategies = []
        for c_id in predicted_clusters:
            persona = cluster_metadata["personas"][str(c_id)]
            cluster_names.append(persona["name"])
            marketing_strategies.append(" | ".join(persona["marketing_strategy"]))
            
        df["Predicted_Cluster"] = predicted_clusters
        df["Cluster_Segment_Name"] = cluster_names
        df["Recommended_Marketing_Strategy"] = marketing_strategies
        
        export_filename = f"segmented_customers_export.csv"
        export_path = os.path.join(EXPORTS_DIR, export_filename)
        df.to_csv(export_path, index=False)
        
        df_clean_json = df.head(10).fillna("")
        preview_records = df_clean_json.to_dict(orient="records")
        
        cluster_counts = df["Predicted_Cluster"].value_counts().to_dict()
        formatted_counts = {str(k): int(v) for k, v in cluster_counts.items()}
        
        return jsonify({
            "success": True,
            "total_processed": len(df),
            "cluster_breakdown": formatted_counts,
            "preview": preview_records,
            "download_url": f"/exports/{export_filename}"
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route("/exports/<path:filename>")
def download_export(filename):
    return send_from_directory(EXPORTS_DIR, filename, as_attachment=True)

if __name__ == "__main__":
    host = os.environ.get("HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", 5000))
    is_prod = "--production" in sys.argv or os.environ.get("FLASK_ENV") == "production"

    if is_prod:
        print(f"Starting Production WSGI Server (Waitress) on http://{host}:{port} ...")
        from waitress import serve
        serve(app, host=host, port=port, threads=6)
    else:
        print(f"Starting Flask Development Server on http://{host}:{port} ...")
        app.run(host=host, port=port, debug=True)
