/**
 * SmartCart Customer Intelligence Engine - Ultra-Modern JS System
 */

let analyticsData = null;
let currentPcaView = '3d';
let activeClusterFilter = null;
let selectedBatchFile = null;

document.addEventListener("DOMContentLoaded", () => {
    loadAnalyticsData();

    window.addEventListener('resize', () => {
        const containers = ['pca-3d-container', 'radar-comparison-chart', 'income-spending-chart'];
        containers.forEach(id => {
            const el = document.getElementById(id);
            if (el && el.querySelector('.js-plotly-plot')) {
                Plotly.Plots.resize(el);
            }
        });
    });
});

// Tab Switcher
function switchTab(tabId) {
    document.querySelectorAll(".tab-content").forEach(el => el.classList.remove("active"));
    document.querySelectorAll(".nav-item").forEach(el => el.classList.remove("active"));

    const targetTab = document.getElementById(`tab-${tabId}`);
    const targetNav = document.getElementById(`nav-${tabId}`);

    if (targetTab) targetTab.classList.add("active");
    if (targetNav) targetNav.classList.add("active");

    const titleMap = {
        'dashboard': { title: 'Executive Customer Intelligence', sub: '3D PCA Feature Space & High-Density Cluster Analytics' },
        'profiler': { title: 'Interactive Profiler Engine', sub: 'Real-Time Machine Learning Cluster Prediction for Single Customers' },
        'batch': { title: 'Batch CSV Processor', sub: 'Upload Raw Customer CSVs & Export Segmented Predictions' },
        'personas': { title: 'Cluster Archetypes & Personas', sub: 'Behavioral Profiles Discovered by Agglomerative ML Model' }
    };

    if (titleMap[tabId]) {
        document.getElementById("page-title").textContent = titleMap[tabId].title;
        document.getElementById("page-subtitle").textContent = titleMap[tabId].sub;
    }

    if (tabId === 'dashboard' && analyticsData) {
        setTimeout(() => {
            if (currentPcaView === '3d') render3DPcaPlot();
            else render2DPcaPlot();
            renderSegmentRadarChart();
            renderIncomeSpendingChart();
        }, 150);
    }
}

// Fetch Analytics & Cluster Metadata from Backend API
async function loadAnalyticsData() {
    try {
        const response = await fetch("/api/analytics");
        if (!response.ok) throw new Error("Failed to load analytics");

        analyticsData = await response.json();
        updateKpiSummary();
        renderPcaLegendPills();
        render3DPcaPlot();
        renderSegmentRadarChart();
        renderIncomeSpendingChart();
        renderPersonasGrid();

        document.getElementById("status-samples").textContent = `${analyticsData.metadata.total_samples.toLocaleString('en-IN')} Customer Vectors`;
    } catch (err) {
        console.error("Error fetching analytics:", err);
    }
}

// Animated Number Counter
function animateCounter(elementId, targetVal, prefix = '', isCurrency = false) {
    const el = document.getElementById(elementId);
    if (!el) return;

    let start = 0;
    const duration = 1200;
    const startTime = performance.now();

    function step(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3); // EaseOutCubic

        const currentVal = Math.floor(easeProgress * targetVal);

        if (isCurrency) {
            el.textContent = `${prefix}${currentVal.toLocaleString('en-IN')}`;
        } else {
            el.textContent = `${prefix}${currentVal.toLocaleString('en-IN')}`;
        }

        if (progress < 1) {
            requestAnimationFrame(step);
        } else {
            if (isCurrency) {
                el.textContent = `${prefix}${targetVal.toLocaleString('en-IN')}`;
            } else {
                el.textContent = `${prefix}${targetVal.toLocaleString('en-IN')}`;
            }
        }
    }

    requestAnimationFrame(step);
}

// Update Top KPI Summary Cards
function updateKpiSummary() {
    if (!analyticsData) return;
    const meta = analyticsData.metadata;

    animateCounter("kpi-total-customers", meta.total_samples);
    animateCounter("kpi-avg-income", meta.overall_avg_income, "₹", true);
    animateCounter("kpi-avg-spending", meta.overall_avg_spending, "₹", true);
}

// Render PCA Legend Filter Pills
function renderPcaLegendPills() {
    if (!analyticsData || !analyticsData.metadata) return;

    const container = document.getElementById("pca-legend-pills");
    if (!container) return;
    container.innerHTML = "";

    const personas = analyticsData.metadata.personas;

    const allPill = document.createElement("span");
    allPill.className = "legend-pill active";
    allPill.style.background = "rgba(168, 85, 247, 0.2)";
    allPill.style.color = "#a855f7";
    allPill.textContent = "All Clusters";
    allPill.onclick = () => filterClusterPca(null, allPill);
    container.appendChild(allPill);

    Object.keys(personas).sort().forEach(cId => {
        const p = personas[cId];
        const pill = document.createElement("span");
        pill.className = "legend-pill";
        pill.style.background = `${p.color}20`;
        pill.style.color = p.color;
        pill.textContent = `${p.icon} C${cId}`;
        pill.onclick = () => filterClusterPca(parseInt(cId), pill);
        container.appendChild(pill);
    });
}

function filterClusterPca(clusterId, clickedPill) {
    activeClusterFilter = clusterId;

    document.querySelectorAll(".legend-pill").forEach(p => p.classList.remove("active"));
    clickedPill.classList.add("active");

    if (currentPcaView === '3d') render3DPcaPlot();
    else render2DPcaPlot();
}

// Render 3D PCA Scatter Plot using Plotly.js
function render3DPcaPlot() {
    if (!analyticsData || !analyticsData.points) return;
    currentPcaView = '3d';

    const container = document.getElementById("pca-3d-container");
    container.innerHTML = "";

    document.getElementById("btn-3d-pca").classList.add("active");
    document.getElementById("btn-2d-pca").classList.remove("active");

    let points = analyticsData.points;
    if (activeClusterFilter !== null) {
        points = points.filter(p => p.cluster === activeClusterFilter);
    }

    const personas = analyticsData.metadata.personas;
    const clusterGroups = {};
    points.forEach(p => {
        if (!clusterGroups[p.cluster]) clusterGroups[p.cluster] = [];
        clusterGroups[p.cluster].push(p);
    });

    const traces = [];
    Object.keys(clusterGroups).sort().forEach(cId => {
        const group = clusterGroups[cId];
        const persona = personas[cId] || { name: `Cluster ${cId}`, color: '#a855f7' };

        traces.push({
            x: group.map(p => p.pca1),
            y: group.map(p => p.pca2),
            z: group.map(p => p.pca3),
            mode: 'markers',
            name: `${persona.icon || ''} ${persona.name}`,
            text: group.map(p => `ID: ${p.id}<br>Income: ₹${p.income.toLocaleString('en-IN')}<br>Spend: ₹${p.spending.toLocaleString('en-IN')}<br>Age: ${p.age}`),
            hoverinfo: 'text+name',
            type: 'scatter3d',
            marker: {
                size: 3.5,
                color: persona.color,
                opacity: 0.85
            }
        });
    });

    const layout = {
        autosize: true,
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { color: '#94a3b8', family: 'Outfit', size: 11 },
        margin: { l: 0, r: 0, b: 0, t: 10 },
        scene: {
            xaxis: { title: 'PCA 1', gridcolor: '#334155', zerolinecolor: '#475569' },
            yaxis: { title: 'PCA 2', gridcolor: '#334155', zerolinecolor: '#475569' },
            zaxis: { title: 'PCA 3', gridcolor: '#334155', zerolinecolor: '#475569' },
            bgcolor: 'rgba(0,0,0,0)',
            aspectmode: 'cube'
        },
        legend: {
            font: { color: '#f8fafc', size: 11 },
            orientation: 'h',
            x: 0,
            y: 1.05
        }
    };

    Plotly.newPlot('pca-3d-container', traces, layout, { responsive: true, displayModeBar: false });
}

// Render 2D PCA Scatter Plot
function render2DPcaPlot() {
    if (!analyticsData || !analyticsData.points) return;
    currentPcaView = '2d';

    const container = document.getElementById("pca-3d-container");
    container.innerHTML = "";

    document.getElementById("btn-3d-pca").classList.remove("active");
    document.getElementById("btn-2d-pca").classList.add("active");

    let points = analyticsData.points;
    if (activeClusterFilter !== null) {
        points = points.filter(p => p.cluster === activeClusterFilter);
    }

    const personas = analyticsData.metadata.personas;
    const clusterGroups = {};
    points.forEach(p => {
        if (!clusterGroups[p.cluster]) clusterGroups[p.cluster] = [];
        clusterGroups[p.cluster].push(p);
    });

    const traces = [];
    Object.keys(clusterGroups).sort().forEach(cId => {
        const group = clusterGroups[cId];
        const persona = personas[cId] || { name: `Cluster ${cId}`, color: '#a855f7' };

        traces.push({
            x: group.map(p => p.pca1),
            y: group.map(p => p.pca2),
            mode: 'markers',
            name: `${persona.icon || ''} ${persona.name}`,
            text: group.map(p => `ID: ${p.id}<br>Income: ₹${p.income.toLocaleString('en-IN')}<br>Spend: ₹${p.spending.toLocaleString('en-IN')}`),
            hoverinfo: 'text+name',
            type: 'scatter',
            marker: {
                size: 5,
                color: persona.color,
                opacity: 0.75
            }
        });
    });

    const layout = {
        autosize: true,
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { color: '#94a3b8', family: 'Outfit', size: 11 },
        margin: { l: 45, r: 20, b: 45, t: 15 },
        xaxis: { title: 'PCA Component 1', gridcolor: 'rgba(255,255,255,0.06)', zerolinecolor: '#475569' },
        yaxis: { title: 'PCA Component 2', gridcolor: 'rgba(255,255,255,0.06)', zerolinecolor: '#475569' },
        legend: { font: { color: '#f8fafc', size: 11 }, orientation: 'h', x: 0, y: 1.1 }
    };

    Plotly.newPlot('pca-3d-container', traces, layout, { responsive: true, displayModeBar: false });
}

// Render Segment Behavioral Radar Chart
function renderSegmentRadarChart() {
    if (!analyticsData || !analyticsData.metadata) return;

    const container = document.getElementById("radar-comparison-chart");
    container.innerHTML = "";

    const personas = analyticsData.metadata.personas;
    const categories = ['Income (Normalized)', 'Total Spending', 'Web Purchases', 'Store Purchases', 'Recency (Days)'];

    // Find max values for normalization
    let maxInc = 0, maxSpend = 0, maxWeb = 0, maxStore = 0, maxRec = 0;
    Object.keys(personas).forEach(cId => {
        const p = personas[cId];
        if (p.avg_income > maxInc) maxInc = p.avg_income;
        if (p.avg_spending > maxSpend) maxSpend = p.avg_spending;
        if (p.avg_web_visits > maxWeb) maxWeb = p.avg_web_visits;
        if (p.avg_store_purchases > maxStore) maxStore = p.avg_store_purchases;
        if (p.avg_recency > maxRec) maxRec = p.avg_recency;
    });

    const traces = [];
    Object.keys(personas).sort().forEach(cId => {
        const p = personas[cId];

        const rVals = [
            (p.avg_income / (maxInc || 1)) * 100,
            (p.avg_spending / (maxSpend || 1)) * 100,
            (p.avg_web_visits / (maxWeb || 1)) * 100,
            (p.avg_store_purchases / (maxStore || 1)) * 100,
            (p.avg_recency / (maxRec || 1)) * 100
        ];

        traces.push({
            type: 'scatterpolar',
            r: rVals,
            theta: categories,
            fill: 'toself',
            name: `${p.icon} ${p.name}`,
            line: { color: p.color, width: 2 },
            fillcolor: `${p.color}25`
        });
    });

    const layout = {
        autosize: true,
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { color: '#94a3b8', family: 'Outfit', size: 11 },
        margin: { l: 40, r: 40, b: 30, t: 20 },
        polar: {
            bgcolor: 'rgba(0,0,0,0)',
            radialaxis: { visible: false, range: [0, 100] },
            angularaxis: { gridcolor: 'rgba(255,255,255,0.08)', linecolor: '#475569' }
        },
        legend: { font: { color: '#f8fafc', size: 11 }, orientation: 'h', x: 0, y: -0.15 }
    };

    Plotly.newPlot('radar-comparison-chart', traces, layout, { responsive: true, displayModeBar: false });
}

// Render Income vs Spending Scatter Chart
function renderIncomeSpendingChart() {
    if (!analyticsData || !analyticsData.points) return;

    const container = document.getElementById("income-spending-chart");
    container.innerHTML = "";

    const points = analyticsData.points;
    const personas = analyticsData.metadata.personas;

    const clusterGroups = {};
    points.forEach(p => {
        if (!clusterGroups[p.cluster]) clusterGroups[p.cluster] = [];
        clusterGroups[p.cluster].push(p);
    });

    const traces = [];
    Object.keys(clusterGroups).sort().forEach(cId => {
        const group = clusterGroups[cId];
        const persona = personas[cId] || { name: `Cluster ${cId}`, color: '#a855f7' };

        traces.push({
            x: group.map(p => p.spending),
            y: group.map(p => p.income),
            mode: 'markers',
            name: persona.name,
            text: group.map(p => `ID: ${p.id}<br>Income: ₹${p.income.toLocaleString('en-IN')}<br>Spend: ₹${p.spending.toLocaleString('en-IN')}`),
            hoverinfo: 'text+name',
            type: 'scatter',
            marker: {
                size: 5,
                color: persona.color,
                opacity: 0.75
            }
        });
    });

    const layout = {
        autosize: true,
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { color: '#94a3b8', family: 'Outfit', size: 11 },
        margin: { l: 55, r: 20, b: 45, t: 15 },
        xaxis: { title: 'Total Spending (₹)', gridcolor: 'rgba(255,255,255,0.06)', zerolinecolor: '#475569' },
        yaxis: { title: 'Annual Income (₹)', gridcolor: 'rgba(255,255,255,0.06)', zerolinecolor: '#475569' },
        showlegend: false
    };

    Plotly.newPlot('income-spending-chart', traces, layout, { responsive: true, displayModeBar: false });
}

// Render Persona Cards in Tab 4
function renderPersonasGrid() {
    if (!analyticsData || !analyticsData.metadata) return;

    const container = document.getElementById("personas-grid-container");
    container.innerHTML = "";

    const personas = analyticsData.metadata.personas;

    Object.keys(personas).sort().forEach(cId => {
        const p = personas[cId];
        const card = document.createElement("div");
        card.className = "persona-card";
        card.style.borderColor = `${p.color}40`;

        card.innerHTML = `
            <div class="persona-header">
                <div class="persona-avatar" style="border: 1px solid ${p.color}; color: ${p.color}; box-shadow: 0 0 15px ${p.color}30;">
                    ${p.icon}
                </div>
                <div class="persona-title">
                    <h3>${p.name}</h3>
                    <span class="cluster-pill" style="background: ${p.color}20; color: ${p.color}; border: 1px solid ${p.color}50;">
                        Cluster ID: ${cId} • ${p.sample_count} Customers
                    </span>
                </div>
            </div>

            <p class="persona-tagline">${p.tagline}</p>

            <div class="persona-stats-grid">
                <div class="stat-box">
                    <span class="stat-label">Avg Income</span>
                    <span class="stat-val" style="color: ${p.color};">₹${p.avg_income.toLocaleString('en-IN')}</span>
                </div>
                <div class="stat-box">
                    <span class="stat-label">Avg Spending</span>
                    <span class="stat-val">₹${p.avg_spending.toLocaleString('en-IN')}</span>
                </div>
                <div class="stat-box">
                    <span class="stat-label">Avg Children</span>
                    <span class="stat-val">${p.avg_children}</span>
                </div>
                <div class="stat-box">
                    <span class="stat-label">Web Purchases</span>
                    <span class="stat-val">${p.avg_web_visits} / mo</span>
                </div>
                <div class="stat-box">
                    <span class="stat-label">Store Purchases</span>
                    <span class="stat-val">${p.avg_store_purchases}</span>
                </div>
                <div class="stat-box">
                    <span class="stat-label">Recency</span>
                    <span class="stat-val">${p.avg_recency} days</span>
                </div>
            </div>

            <div class="strategy-title"><i class="fa-solid fa-bullseye"></i> Targeted AI Strategy</div>
            <ul class="strategy-list">
                ${p.marketing_strategy.map(item => `<li>${item}</li>`).join('')}
            </ul>
        `;

        container.appendChild(card);
    });
}

// Synchronize Sliders with Value Display Pills
function syncSliderVal(name, prefix = '₹', formatLocale = true) {
    const input = document.getElementById(`input-${name}`);
    const pill = document.getElementById(`val-${name}`);
    if (!input || !pill) return;

    const val = parseFloat(input.value);
    if (formatLocale) {
        pill.textContent = `${prefix}${val.toLocaleString('en-IN')}`;
    } else {
        pill.textContent = `${prefix}${val}`;
    }
}

function updateAgePreview() {
    const birthYear = parseInt(document.getElementById("input-birth").value) || 1980;
    const age = 2026 - birthYear;
    document.getElementById("val-age").textContent = age;
}

// Preset Sample Loader for Profiler Form
function populateSampleData() {
    document.getElementById("input-income").value = 85000;
    syncSliderVal('income', '₹', true);

    document.getElementById("input-birth").value = 1978;
    updateAgePreview();

    document.getElementById("input-education").value = "PostGraduate";
    document.getElementById("input-marital").value = "Married";
    document.getElementById("input-kidhome").value = 0;
    document.getElementById("input-teenhome").value = 0;

    document.getElementById("input-wines").value = 750;
    syncSliderVal('wines', '₹', true);

    document.getElementById("input-meat").value = 520;
    syncSliderVal('meat', '₹', true);

    document.getElementById("input-fruits").value = 120;
    syncSliderVal('fruits', '₹', true);

    document.getElementById("input-fish").value = 110;
    syncSliderVal('fish', '₹', true);

    document.getElementById("input-sweet").value = 85;
    syncSliderVal('sweet', '₹', true);

    document.getElementById("input-gold").value = 95;
    syncSliderVal('gold', '₹', true);

    document.getElementById("input-web-purchases").value = 8;
    document.getElementById("input-store-purchases").value = 10;
    document.getElementById("input-catalog-purchases").value = 6;
    document.getElementById("input-web-visits").value = 3;
    document.getElementById("input-recency").value = 14;
    document.getElementById("input-deals").value = 1;
}

// Handle Real-Time Prediction Submit
async function handlePredictionSubmit(e) {
    e.preventDefault();

    const submitBtn = document.getElementById("btn-predict-submit");
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Processing ML Vectors...`;

    const payload = {
        Income: parseFloat(document.getElementById("input-income").value),
        Year_Birth: parseInt(document.getElementById("input-birth").value),
        Education: document.getElementById("input-education").value,
        Marital_Status: document.getElementById("input-marital").value,
        Kidhome: parseInt(document.getElementById("input-kidhome").value),
        Teenhome: parseInt(document.getElementById("input-teenhome").value),
        MntWines: parseFloat(document.getElementById("input-wines").value),
        MntFruits: parseFloat(document.getElementById("input-fruits").value),
        MntMeatProducts: parseFloat(document.getElementById("input-meat").value),
        MntFishProducts: parseFloat(document.getElementById("input-fish").value),
        MntSweetProducts: parseFloat(document.getElementById("input-sweet").value),
        MntGoldProds: parseFloat(document.getElementById("input-gold").value),
        NumWebPurchases: parseInt(document.getElementById("input-web-purchases").value),
        NumStorePurchases: parseInt(document.getElementById("input-store-purchases").value),
        NumCatalogPurchases: parseInt(document.getElementById("input-catalog-purchases").value),
        NumWebVisitsMonth: parseInt(document.getElementById("input-web-visits").value),
        Recency: parseInt(document.getElementById("input-recency").value),
        NumDealsPurchases: parseInt(document.getElementById("input-deals").value)
    };

    try {
        const response = await fetch("/api/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const res = await response.json();
        if (res.success) {
            showPredictionModal(res);
        } else {
            alert(`Prediction Error: ${res.error}`);
        }
    } catch (err) {
        console.error("Prediction API error:", err);
        alert("Failed to connect to backend server");
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<i class="fa-solid fa-bolt"></i> Run Machine Learning Prediction`;
    }
}

// Show Prediction Result Modal
function showPredictionModal(data) {
    const p = data.persona;
    const modal = document.getElementById("prediction-modal");

    document.getElementById("modal-banner").style.background = `linear-gradient(135deg, ${p.color}40, rgba(15, 23, 42, 0.95))`;
    document.getElementById("modal-icon").textContent = p.icon;
    document.getElementById("modal-segment-name").textContent = p.name;
    document.getElementById("modal-segment-name").style.color = p.color;
    document.getElementById("modal-cluster-id").textContent = `Cluster ID: ${data.predicted_cluster}`;
    document.getElementById("modal-tagline").textContent = p.tagline;

    document.getElementById("modal-income").textContent = `₹${data.customer_summary.Income.toLocaleString('en-IN')}`;
    document.getElementById("modal-spending").textContent = `₹${data.customer_summary.Total_Spending.toLocaleString('en-IN')}`;
    document.getElementById("modal-pca").textContent = `[${data.pca_coordinates.join(', ')}]`;

    const strategyList = document.getElementById("modal-strategy-list");
    strategyList.innerHTML = p.marketing_strategy.map(item => `<li>${item}</li>`).join('');

    modal.classList.add("active");
}

function closePredictionModal() {
    document.getElementById("prediction-modal").classList.remove("active");
}

// Batch Drag & Drop Handlers
function triggerFileInput() {
    document.getElementById("batch-file-input").click();
}

function handleDragOver(e) {
    e.preventDefault();
    document.getElementById("dropzone").classList.add("dragover");
}

function handleDragLeave(e) {
    e.preventDefault();
    document.getElementById("dropzone").classList.remove("dragover");
}

function handleFileDrop(e) {
    e.preventDefault();
    document.getElementById("dropzone").classList.remove("dragover");
    if (e.dataTransfer.files.length > 0) {
        setSelectedFile(e.dataTransfer.files[0]);
    }
}

function handleFileSelected(e) {
    if (e.target.files.length > 0) {
        setSelectedFile(e.target.files[0]);
    }
}

function setSelectedFile(file) {
    if (!file.name.endsWith('.csv')) {
        alert("Please select a valid .csv file");
        return;
    }
    selectedBatchFile = file;
    document.getElementById("selected-file-badge").textContent = `📁 File Selected: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    document.getElementById("batch-action-bar").style.display = "block";
    document.getElementById("batch-results").style.display = "none";
}

// Execute Batch ML Processing
async function processBatchFile() {
    if (!selectedBatchFile) return;

    document.getElementById("batch-action-bar").style.display = "none";
    document.getElementById("batch-processing-indicator").style.display = "block";

    const formData = new FormData();
    formData.append("file", selectedBatchFile);

    try {
        const response = await fetch("/api/batch-predict", {
            method: "POST",
            body: formData
        });

        const res = await response.json();
        if (res.success) {
            renderBatchResults(res);
        } else {
            alert(`Batch Processing Error: ${res.error}`);
            document.getElementById("batch-action-bar").style.display = "block";
        }
    } catch (err) {
        console.error("Batch processing error:", err);
        alert("Failed to connect to batch API server");
        document.getElementById("batch-action-bar").style.display = "block";
    } finally {
        document.getElementById("batch-processing-indicator").style.display = "none";
    }
}

function renderBatchResults(data) {
    document.getElementById("batch-results").style.display = "block";
    document.getElementById("batch-summary-text").textContent = `Successfully processed ${data.total_processed.toLocaleString('en-IN')} customer records.`;

    document.getElementById("btn-download-csv").href = data.download_url;

    const tbody = document.getElementById("batch-preview-body");
    tbody.innerHTML = "";

    data.preview.forEach(row => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${row.ID || '-'}</td>
            <td>₹${(row.Income || 0).toLocaleString('en-IN')}</td>
            <td>${row.Education || '-'}</td>
            <td>${row.Recency || 0} days</td>
            <td><span class="cluster-pill" style="background: rgba(168,85,247,0.2); color: #a855f7;">Cluster ${row.Predicted_Cluster}</span></td>
            <td><strong>${row.Cluster_Segment_Name}</strong></td>
            <td style="font-size: 11px; color: #94a3b8;">${row.Recommended_Marketing_Strategy}</td>
        `;
        tbody.appendChild(tr);
    });
}
