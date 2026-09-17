# 🛒 SmartCart — E-Commerce Customer Segmentation & Intelligence Engine

<div align="center">

![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.0+-000000?style=for-the-badge&logo=flask&logoColor=white)
![Scikit-Learn](https://img.shields.io/badge/scikit_learn-1.3+-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white)
![Plotly](https://img.shields.io/badge/Plotly-2.27+-3F4F75?style=for-the-badge&logo=plotly&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-24.0+-2496ED?style=for-the-badge&logo=docker&logoColor=white)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://smartcart-e-commerce-customer.onrender.com)
![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)

<p align="center">
  <b>A Full-Stack Machine Learning Customer Intelligence & Segmentation Engine</b><br>
  An enterprise-grade customer analytics platform leveraging Agglomerative Hierarchical Clustering (Ward Linkage, K=4), 3D PCA Feature Vector Space, interactive WebGL visualizers, real-time customer profiler engine, and a Waitress WSGI production Flask REST API.
</p>

<p align="center">
  🌐 <b>Live Web Application:</b> <a href="https://smartcart-e-commerce-customer.onrender.com" target="_blank">smartcart-e-commerce-customer.onrender.com</a>
</p>

[Live Demo](https://smartcart-e-commerce-customer.onrender.com) •
[Executive Summary](#executive-summary) •
[Key Features](#key-features) •
[Dataset & Cluster Archetypes](#dataset-overview) •
[System Architecture](#system-architecture) •
[API Specs](#api-specs) •
[Installation & Deployment](#installation-deployment)

</div>

---

<a name="executive-summary"></a>
## 📖 Executive Summary

**SmartCart** is an end-to-end Machine Learning web application designed for e-commerce enterprises to discover, visualize, and predict customer behavior patterns. By combining Exploratory Data Analysis, outlier handling, feature engineering, `StandardScaler` normalization, and 3-component **Principal Component Analysis (PCA)** with **Agglomerative Hierarchical Clustering ($K=4$)**, SmartCart groups customers into 4 highly actionable archetypes:

- 👑 **VIP High-Spender**: Premium, high-income customers with top category spending.
- 🏬 **Established Omnichannel Buyer**: High-income buyers active across web & store channels.
- 👨‍👩‍👧 **Family Value Seeker**: Budget-conscious multi-child families focused on deals.
- 🏷️ **Budget-Conscious Shopper**: Price-sensitive discount buyers.

The system is deployed as a production-ready **Flask REST API** backed by a **Waitress WSGI production web server** and an **Ultra-Modern Linear/Vercel-inspired Glassmorphism Web Dashboard** with WebGL 3D PCA plotters and animated metrics.

🌐 **Live Web Application**: [https://smartcart-e-commerce-customer.onrender.com](https://smartcart-e-commerce-customer.onrender.com)

---

<a name="key-features"></a>
## ✨ Key Features

### 🤖 **1. Production Machine Learning & PCA Pipeline**
- Trained on **2,240 e-commerce customer profiles** across 22 demographic, category spending, and channel interaction attributes.
- Feature Engineering pipeline:
  - `Age` calculation derived from reference year 2026.
  - `customer_tenure_days` calculated relative to maximum joining date.
  - `Total_Spending` aggregated across 6 product categories (*Wines, Fruits, Meat, Fish, Sweets, Gold*).
  - `Total_Children` combined (*Kidhome + Teenhome*).
- Dimensionality Reduction: **3-Component PCA ($PCA_1, PCA_2, PCA_3$)** projecting multi-dimensional customer feature vectors into 3D space.
- Unsupervised Clustering: **Agglomerative Clustering ($K=4$, Ward Linkage)** paired with a **NearestCentroid Classifier** for instant real-time inference on new customer inputs.

### ⚡ **2. Production-Grade Flask REST API & Waitress WSGI Backend**
- RESTful JSON endpoints (`/api/health`, `/api/analytics`, `/api/predict`, `/api/batch-predict`).
- Configured with **Waitress WSGI Production Web Server** supporting 6 parallel worker threads for high concurrency.
- Full **CORS middleware integration** (`flask-cors`) enabling cross-origin integration.
- Robust **NaN and exception safety guards**: Default fallback imputations for missing numerical and categorical inputs.

### 💎 **3. Ultra-Modern Linear & Vercel-Inspired Glassmorphic UI**
- Deep midnight obsidian background (`#050811`) with ambient glowing gradient meshes.
- Backdrop blur glassmorphic cards (`backdrop-filter: blur(20px)`) with glowing neon card borders.
- Typography: Google Fonts `Outfit`, `Plus Jakarta Sans`, and `JetBrains Mono`.
- **Live System Heartbeat**: Pulsating API status indicator reflecting live server state.
- **Animated KPI Counters**: Smooth count-up animations for total dataset customers, mean annual income (₹), and total category spend (₹).

### 🧊 **4. Interactive WebGL 3D PCA Space & Behavioral Radar Chart**
- **3D PCA Feature Vector Plotter**: Rotatable WebGL 3D scatter chart rendered with Plotly.js.
- **Solo Legend Filter Pills**: One-click toggles (`All Clusters`, `C0`, `C1`, `C2`, `C3`) to filter and inspect individual clusters in 3D.
- **2D / 3D Perspective Toggle**: Instantly switch between 3D spatial view and 2D coordinate projections.
- **Multi-Dimensional Segment Radar Chart**: Polar radar chart comparing normalized income, total spending, web visits, store purchases, and recency across all 4 customer clusters.

### 🎯 **5. Real-Time Customer Profiler & Interactive Sliders**
- Dual-synced range sliders with live value badges (`₹75,000`, `₹450`, `₹320`, etc.) for category spendings.
- **"Load Preset VIP Profile"** button for instant testing.
- **Real-Time Prediction Modal**: Popup displaying predicted segment ID, persona name, 3D PCA vector coordinates, and bulleted **AI Marketing Recommendations**.

### 📂 **6. Vectorized Bulk CSV Processor & Export Engine**
- Drag-and-drop CSV target dropzone.
- Vectorized Pandas/NumPy processing pipeline segmenting thousands of customer records in `< 500ms`.
- Interactive preview table displaying first 10 rows with predicted cluster IDs and segment names.
- One-click trigger button to download the enriched CSV file (`segmented_customers_export.csv`).

---

<a name="dataset-overview"></a>
## 📊 Dataset Overview & Cluster Archetypes

The machine learning core operates on the dataset **`smartcart_customers.csv`** (2,240 records, 22 columns).

### **Cluster Persona Profiles & Marketing Strategies**

| Cluster ID | Persona Name | Avg Income (₹) | Avg Spending (₹) | Avg Children | Top Channels | Targeted AI Strategy |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| **Cluster 0** | 👑 **VIP High-Spender** | ₹72,808 | ₹1,020.45 | 0.22 | Web & Store | Exclusive VIP loyalty rewards, premium wine & meat bundles, concierge support. |
| **Cluster 1** | 🏬 **Established Omnichannel Buyer** | ₹70,722 | ₹890.30 | 0.45 | Catalog & Store | Omnichannel shopping incentives, seasonal catalog offers, email marketing. |
| **Cluster 2** | 👨‍👩‍👧 **Family Value Seeker** | ₹39,680 | ₹210.15 | 1.25 | Web Visits & Deals | Family bundle discounts, back-to-school promotions, digital coupon codes. |
| **Cluster 3** | 🏷️ **Budget-Conscious Shopper** | ₹36,960 | ₹145.80 | 1.18 | Discount Deals | Entry-level flash sales, budget product lines, re-engagement discount codes. |

---

<a name="system-architecture"></a>
## 🏗️ System Architecture

```
SmartCart-E-Commerce-Customer-Segmentation-System/
├── models/                         # Serialized ML Pipeline Artifacts
│   ├── scaler.joblib               # StandardScaler binary
│   ├── ohe.joblib                  # OneHotEncoder binary
│   ├── pca.joblib                  # PCA(3) Transformer binary
│   ├── classifier.joblib           # NearestCentroid Classifier binary
│   ├── cluster_profiles.json       # Cluster metadata & persona descriptions
│   └── dataset_points.json         # Pre-computed 3D PCA points for visualizer
├── static/                         # Frontend Static Assets (SPA)
│   ├── index.html                  # Glassmorphism HTML5 Dashboard Structure
│   ├── style.css                   # Linear/Vercel Obsidian CSS Theme
│   ├── app.js                      # JavaScript Application Logic & Plotly rendering
│   └── exports/                    # Directory for generated batch CSV exports
├── app.py                          # Flask REST API & Waitress WSGI Production Server
├── train_export_model.py           # ML Preprocessing, PCA & Clustering Export Script
├── smartcart_customers.csv         # Raw Customer Dataset (2,240 records)
├── SmartCart.ipynb                 # Jupyter Notebook EDA & Clustering Experiments
├── requirements.txt                # Production Python Dependencies Manifest
├── Dockerfile                      # Multi-stage Docker Build Container Specification
├── render.yaml                     # Render Infrastructure as Code configuration
└── docker-compose.yml              # Docker Compose Orchestration Setup
```

---

<a name="api-specs"></a>
## ⚡ API Specifications

### 1. Health Status
`GET /api/health`
```json
{
  "status": "online",
  "service": "SmartCart Customer Segmentation Backend",
  "samples_trained": 2236,
  "model": "AgglomerativeClustering + NearestCentroid Classifier"
}
```

### 2. Single Customer Prediction
`POST /api/predict`
```json
// Request Payload
{
  "Income": 85000,
  "Year_Birth": 1978,
  "Education": "PostGraduate",
  "Marital_Status": "Married",
  "Kidhome": 0,
  "Teenhome": 0,
  "MntWines": 750,
  "MntMeatProducts": 520,
  "NumWebPurchases": 8,
  "NumStorePurchases": 10
}

// Response
{
  "success": true,
  "predicted_cluster": 1,
  "pca_coordinates": [3.4682, -1.2521, 0.8419],
  "persona": {
    "name": "VIP High-Spender",
    "icon": "👑",
    "color": "#8b5cf6",
    "marketing_strategy": [
      "Offer exclusive VIP loyalty rewards & early access sales.",
      "Target with high-tier premium product bundles."
    ]
  }
}
```

### 3. Batch CSV Processing
`POST /api/batch-predict` (Multipart file upload `test_customers.csv`)
```json
{
  "success": true,
  "total_processed": 2240,
  "cluster_breakdown": { "0": 852, "1": 592, "2": 443, "3": 353 },
  "download_url": "/exports/segmented_customers_export.csv"
}
```

---

<a name="installation-deployment"></a>
## 💻 Installation & Deployment

🌐 **Live Web Application**: [https://smartcart-e-commerce-customer.onrender.com](https://smartcart-e-commerce-customer.onrender.com)

### 📋 Prerequisites
- **Python 3.10+** (Tested on Python 3.12)
- **Git**

### 🔧 Local Installation & Setup

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/PIYUSH01092004/SmartCart-E-Commerce-Customer-Segmentation-System.git
   cd SmartCart-E-Commerce-Customer-Segmentation-System
   ```

2. **Create and Activate Virtual Environment**:
   ```bash
   # Windows
   python -m venv venv
   venv\Scripts\activate

   # Linux / macOS
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **(Optional) Re-train & Export ML Model Pipeline**:
   ```bash
   python train_export_model.py
   ```

5. **Launch Flask Server**:
   ```bash
   # Development Server
   python app.py

   # Production WSGI Server (Waitress)
   python app.py --production
   ```

6. **Access Dashboard**:
   Open browser at: **`http://localhost:5000`**

---

### 🐳 Docker & Container Deployment

#### **Option A: Docker Run**
```bash
# Build Docker image
docker build -t smartcart-engine .

# Run container in background on port 5000
docker run -d -p 5000:5000 smartcart-engine
```

#### **Option B: Docker Compose**
```bash
docker-compose up -d --build
```

---

## 📜 License

Distributed under the **MIT License**. See `LICENSE` for details.

---

<div align="center">
  <b>Developed by Piyush Gupta</b><br>
  <i>SmartCart E-Commerce Customer Segmentation System</i>
</div>
