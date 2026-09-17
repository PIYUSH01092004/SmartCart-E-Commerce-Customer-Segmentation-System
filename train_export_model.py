import json
import os
import joblib
import pandas as pd
import numpy as np

from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.decomposition import PCA
from sklearn.cluster import AgglomerativeClustering
from sklearn.neighbors import NearestCentroid

def train_and_export():
    print("Loading smartcart_customers.csv...")
    df = pd.read_csv("smartcart_customers.csv")
    
    # 1. Handle Missing Values
    df['Income'] = df['Income'].fillna(df['Income'].median())
    
    # 2. Feature Engineering
    df['Age'] = 2026 - df['Year_Birth']
    
    df['Dt_Customer'] = pd.to_datetime(df['Dt_Customer'], dayfirst=True)
    ref_date = df['Dt_Customer'].max()
    df['customer_tenure_days'] = (ref_date - df['Dt_Customer']).dt.days
    
    df['Total_Spending'] = (
        df['MntWines'] + df['MntFruits'] + df['MntMeatProducts'] + 
        df['MntFishProducts'] + df['MntSweetProducts'] + df['MntGoldProds']
    )
    df['Total_Children'] = df['Kidhome'] + df['Teenhome']
    
    df['Education'] = df['Education'].replace({
        'Basic': 'UnderGraduate', '2n Cycle': 'UnderGraduate',
        'Graduation': 'Graduate',
        'Master': 'PostGraduate', 'PhD': 'PostGraduate'
    })
    
    df['Living_with'] = df['Marital_Status'].replace({
        'Married': 'Partner', 'Together': 'Partner',
        'Single': 'Alone', 'Divorced': 'Alone',
        'Widow': 'Alone', 'Absurd': 'Alone', 'YOLO': 'Alone'
    })
    
    cols_to_drop = ['ID', 'Year_Birth', 'Marital_Status', 'Kidhome', 'Teenhome', 'Dt_Customer']
    spending_cols = ['MntWines', 'MntFruits', 'MntMeatProducts', 'MntFishProducts', 'MntSweetProducts', 'MntGoldProds']
    
    df_cleaned = df.drop(columns=cols_to_drop + spending_cols)
    df_cleaned = df_cleaned[(df_cleaned['Age'] < 90) & (df_cleaned['Income'] < 600000)].copy()
    
    print(f"Dataset cleaned. Valid samples: {len(df_cleaned)}")
    
    cat_cols = ['Education', 'Living_with']
    ohe = OneHotEncoder(sparse_output=False, handle_unknown='ignore')
    enc_cols = ohe.fit_transform(df_cleaned[cat_cols])
    enc_df = pd.DataFrame(enc_cols, columns=ohe.get_feature_names_out(cat_cols), index=df_cleaned.index)
    
    df_encoded = pd.concat([df_cleaned.drop(columns=cat_cols), enc_df], axis=1)
    feature_columns = list(df_encoded.columns)
    
    scaler = StandardScaler()
    x_scaled = scaler.fit_transform(df_encoded)
    
    pca = PCA(n_components=3, random_state=42)
    x_pca = pca.fit_transform(x_scaled)
    
    agg = AgglomerativeClustering(n_clusters=4, linkage='ward')
    cluster_labels = agg.fit_predict(x_pca)
    df_cleaned['Cluster'] = cluster_labels
    
    classifier = NearestCentroid()
    classifier.fit(x_pca, cluster_labels)
    
    cluster_means = df_cleaned.groupby('Cluster').mean(numeric_only=True)
    
    personas = {}
    default_colors = ["#8b5cf6", "#06b6d4", "#f59e0b", "#10b981"] # Purple, Cyan, Amber, Emerald
    default_icons = ["👑", "🏬", "👨‍👩‍👧", "🏷️"]
    
    for c in range(4):
        c_mean = cluster_means.loc[c]
        c_count = int((cluster_labels == c).sum())
        
        income = float(c_mean.get('Income', 0))
        spend = float(c_mean.get('Total_Spending', 0))
        children = float(c_mean.get('Total_Children', 0))
        web_visits = float(c_mean.get('NumWebVisitsMonth', 0))
        store_purchases = float(c_mean.get('NumStorePurchases', 0))
        
        color = default_colors[c]
        icon = default_icons[c]
        
        if income > 68000 and spend > 1000:
            name = "VIP High-Spender"
            tagline = "High income, premium product buyers with high cart values."
            strategy = [
                "Offer exclusive VIP loyalty rewards & early access sales.",
                "Target with high-tier premium product bundles (e.g. Fine Wines, Meat selection).",
                "Provide personalized concierge customer support."
            ]
        elif income > 55000:
            name = "Established Omnichannel Buyer"
            tagline = "High-income customers active in both physical store and online shopping."
            strategy = [
                "Promote hybrid omnichannel shopping incentives.",
                "Send catalog promotions and seasonal luxury offers.",
                "Engage via targeted email marketing campaigns."
            ]
        elif children >= 1.0:
            name = "Family Value Seeker"
            tagline = "Budget-conscious families with children looking for deals."
            strategy = [
                "Provide multi-buy family discounts and bundle deals.",
                "Highlight promotions during back-to-school & holiday seasons.",
                "Send digital coupon codes via SMS and mobile app notifications."
            ]
        else:
            name = "Budget-Conscious Shopper"
            tagline = "Lower spending segment active on deals and price discounts."
            strategy = [
                "Incentivize with entry-level discounts and flash sales.",
                "Focus on budget-friendly product lines.",
                "Use re-engagement emails with special discount codes."
            ]
            
        personas[str(c)] = {
            "cluster_id": c,
            "name": name,
            "tagline": tagline,
            "icon": icon,
            "color": color,
            "sample_count": c_count,
            "avg_income": round(income, 2),
            "avg_spending": round(spend, 2),
            "avg_age": round(float(c_mean.get('Age', 0)), 1),
            "avg_children": round(children, 2),
            "avg_web_visits": round(web_visits, 1),
            "avg_store_purchases": round(store_purchases, 1),
            "avg_recency": round(float(c_mean.get('Recency', 0)), 1),
            "marketing_strategy": strategy
        }
        
    points_export = []
    for i in range(len(df_cleaned)):
        points_export.append({
            "id": int(df.iloc[i]['ID']) if 'ID' in df.columns else i,
            "pca1": round(float(x_pca[i, 0]), 4),
            "pca2": round(float(x_pca[i, 1]), 4),
            "pca3": round(float(x_pca[i, 2]), 4),
            "cluster": int(cluster_labels[i]),
            "income": round(float(df_cleaned.iloc[i]['Income']), 2),
            "spending": round(float(df_cleaned.iloc[i]['Total_Spending']), 2),
            "age": int(df_cleaned.iloc[i]['Age'])
        })
        
    os.makedirs("models", exist_ok=True)
    
    print("Exporting trained models to models/ directory...")
    joblib.dump(scaler, "models/scaler.joblib")
    joblib.dump(ohe, "models/ohe.joblib")
    joblib.dump(pca, "models/pca.joblib")
    joblib.dump(classifier, "models/classifier.joblib")
    
    metadata = {
        "feature_columns": feature_columns,
        "cat_cols": cat_cols,
        "total_samples": len(df_cleaned),
        "overall_avg_income": round(float(df_cleaned['Income'].mean()), 2),
        "overall_avg_spending": round(float(df_cleaned['Total_Spending'].mean()), 2),
        "overall_avg_age": round(float(df_cleaned['Age'].mean()), 1),
        "personas": personas
    }
    
    with open("models/cluster_profiles.json", "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)
        
    with open("models/dataset_points.json", "w", encoding="utf-8") as f:
        json.dump(points_export, f, indent=2)
        
    print("Training and model export completed successfully!")

if __name__ == "__main__":
    train_and_export()
