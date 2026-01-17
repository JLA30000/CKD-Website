import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from "react";
import "./index.css";

function HomePage() {
  const navigate = useNavigate();
  
  return (
    <div className="home-container">
      <div className="home-header">
        <h1>RenalGuard CKD Predictor</h1>
        <p className="subtitle">Advanced Machine Learning for Chronic Kidney Disease Risk Assessment</p>
      </div>
      
      <div className="models-overview">
        <h2>Select Prediction Model</h2>
        <div className="models-grid">
          <div className="model-card" onClick={() => navigate('/xgboost')}>
            <div className="model-icon xgboost">
              <span>XG</span>
            </div>
            <h3>XGBoost</h3>
            <p>Gradient boosting model with high accuracy and feature importance analysis</p>
            <div className="model-stats">
              <span>Accuracy: 100%</span>
              <span>ROC AUC: 1.0</span>
            </div>
          </div>
          
          <div className="model-card" onClick={() => navigate('/random-forest')}>
            <div className="model-icon randomforest">
              <span>RF</span>
            </div>
            <h3>Random Forest</h3>
            <p>Ensemble decision tree model robust to outliers and noise</p>
            <div className="model-stats">
              <span>Accuracy: 100%</span>
              <span>ROC AUC: 1.0</span>
            </div>
          </div>
          
          <div className="model-card" onClick={() => navigate('/logistic-regression')}>
            <div className="model-icon logistic">
              <span>LR</span>
            </div>
            <h3>Logistic Regression</h3>
            <p>Statistical model providing interpretable probability estimates</p>
            <div className="model-stats">
              <span>Accuracy: 98.75%</span>
              <span>ROC AUC: 1.0</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="quick-start">
        <h2>How to Use</h2>
        <ol className="instructions">
          <li>Select a prediction model based on your needs</li>
          <li>Enter patient data with default normal values pre-filled</li>
          <li>Adjust any values based on patient measurements</li>
          <li>Click Predict to get CKD risk assessment</li>
          <li>Review results and clinical recommendations</li>
        </ol>
      </div>
      
      <div className="data-notes">
        <h3>Note on Default Values</h3>
        <p>All fields are pre-filled with normal healthy adult values. You may leave unknown values as defaults.</p>
        <p>Blood pressure requires both systolic (upper) and diastolic (lower) values.</p>
      </div>
    </div>
  );
}

function PredictionForm({ modelName, endpoint }) {
  const [formData, setFormData] = useState({
    age: 50,
    systolic_bp: 120,
    diastolic_bp: 80,
    specific_gravity: 1.015,
    albumin: 0,
    sugar: 0,
    red_blood_cells: 0,
    pus_cell: 0,
    pus_cell_clumps: 0,
    bacteria: 0,
    blood_glucose_random: 100,
    blood_urea: 30,
    serum_creatinine: 0.9,
    sodium: 140,
    potassium: 4.0,
    hemoglobin: 13.5,
    packed_cell_volume: 45,
    white_blood_cell_count: 7800,
    red_blood_cell_count: 5.0,
    hypertension: 0,
    diabetes_mellitus: 0,
    coronary_artery_disease: 0,
    appetite: 0,
    pedal_edema: 0,
    anemia: 0
  });
  
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("demographic");
  const [activeMainTab, setActiveMainTab] = useState("input");
  
  // Clear results when model changes
  useEffect(() => {
    setResult(null);
    setError("");
    setActiveMainTab("input");
    setActiveTab("demographic");
    fetchDefaults();
  }, [modelName, endpoint]); // Reset when modelName or endpoint changes
  
  // ... rest of your component code

  const modelData = {
    "XGBoost": {
      accuracy: "100%",
      precision: "100%",
      recall: "100%",
      f1: "100%",
      auc: "1.0",
      confusion_matrix: [[30, 0], [0, 50]],
      support: [30, 50],
      top_features: [
        {name: "Hemoglobin (hemo)", importance: 0.215},
        {name: "Diabetes Yes (dm_yes)", importance: 0.172},
        {name: "Specific Gravity (sg)", importance: 0.119},
        {name: "Packed Cell Volume (pcv)", importance: 0.114},
        {name: "Albumin (al)", importance: 0.084}
      ]
    },
    "Random Forest": {
      accuracy: "100%",
      precision: "100%",
      recall: "100%",
      f1: "100%",
      auc: "1.0",
      confusion_matrix: [[30, 0], [0, 50]],
      support: [30, 50],
      top_features: [
        {name: "Hemoglobin (hemo)", importance: 0.216},
        {name: "Packed Cell Volume (pcv)", importance: 0.161},
        {name: "Serum Creatinine (sc)", importance: 0.123},
        {name: "RBC Normal (rbc_normal)", importance: 0.105},
        {name: "Specific Gravity (sg)", importance: 0.085}
      ]
    },
    "Logistic Regression": {
      accuracy: "98.75%",
      precision: "100% / 98%",
      recall: "100% / 98%",
      f1: "99%",
      auc: "1.0",
      confusion_matrix: [[30, 0], [1, 49]],
      support: [30, 50],
      top_features: [
        {name: "RBC Normal (rbc_normal)", importance: -1.574},
        {name: "Hemoglobin (hemo)", importance: -1.292},
        {name: "Specific Gravity (sg)", importance: -1.196},
        {name: "Packed Cell Volume (pcv)", importance: -1.154},
        {name: "Albumin (al)", importance: 0.980}
      ]
    }
  };

  const currentModelData = modelData[modelName] || {};

  useEffect(() => {
    fetchDefaults();
  }, []);

  const fetchDefaults = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/defaults");
      if (response.ok) {
        const data = await response.json();
        setFormData(data);
      }
    } catch (err) {
      console.log("Using local defaults");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const numValue = value === "" ? "" : Number(value);
    setFormData(prev => ({
      ...prev,
      [name]: numValue
    }));
  };

  const handleSelectChange = (e) => {
    const { name, value } = e.target;
    const numValue = value === "yes" || value === "abnormal" || value === "present" || value === "poor" ? 1 : 0;
    setFormData(prev => ({
      ...prev,
      [name]: numValue
    }));
  };

  const predict = async () => {
    setLoading(true);
    setError("");
    setResult(null);
    
    if (formData.diastolic_bp >= formData.systolic_bp) {
      setError("Diastolic blood pressure must be lower than systolic blood pressure");
      setLoading(false);
      return;
    }

    try {
      const url = `http://127.0.0.1:8000/predict/${endpoint}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP error: ${res.status}`);
      }

      const data = await res.json();
      setResult(data);
      setActiveMainTab("results");
    } catch (err) {
      console.error("Prediction error:", err);
      setError(err.message || "Failed to get prediction. Check if backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    fetchDefaults();
    setResult(null);
    setError("");
  };

  const getSelectValue = (fieldName) => {
    const value = formData[fieldName];
    if (fieldName === "red_blood_cells" || fieldName === "pus_cell") {
      return value === 1 ? "abnormal" : "normal";
    } else if (fieldName === "pus_cell_clumps" || fieldName === "bacteria") {
      return value === 1 ? "present" : "notpresent";
    } else if (fieldName === "appetite") {
      return value === 1 ? "poor" : "good";
    } else {
      return value === 1 ? "yes" : "no";
    }
  };

  const navigate = useNavigate();

  return (
    <div className="prediction-container">
      <div className="prediction-header">
        <button className="back-button" onClick={() => navigate('/')}>
          ← Back to Models
        </button>
        <h1>{modelName} CKD Predictor</h1>
        <p className="model-description">
          {modelName === "XGBoost" && "Extreme Gradient Boosting - High performance ensemble model"}
          {modelName === "Random Forest" && "Random Forest - Robust ensemble of decision trees"}
          {modelName === "Logistic Regression" && "Logistic Regression - Statistical probability model"}
        </p>
        
        <div className="main-tabs">
          <button 
            className={activeMainTab === "input" ? "active" : ""}
            onClick={() => setActiveMainTab("input")}
          >
            Enter Patient Data
          </button>
          <button 
            className={activeMainTab === "model-info" ? "active" : ""}
            onClick={() => setActiveMainTab("model-info")}
          >
            Model Information
          </button>
          <button 
            className={activeMainTab === "results" ? "active" : ""}
            onClick={() => setActiveMainTab("results")}
            disabled={!result}
          >
            Prediction Results
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {activeMainTab === "input" && (
        <>
          <div className="tabs">
            <button className={activeTab === "demographic" ? "active" : ""} onClick={() => setActiveTab("demographic")}>
              Patient Info
            </button>
            <button className={activeTab === "urine" ? "active" : ""} onClick={() => setActiveTab("urine")}>
              Urine Tests
            </button>
            <button className={activeTab === "blood" ? "active" : ""} onClick={() => setActiveTab("blood")}>
              Blood Tests
            </button>
            <button className={activeTab === "history" ? "active" : ""} onClick={() => setActiveTab("history")}>
              Medical History
            </button>
          </div>

          <div className="form-section">
            {activeTab === "demographic" && (
              <div className="input-grid">
                <div className="input-group">
                  <label>Age (years)</label>
                  <input type="number" name="age" value={formData.age} onChange={handleInputChange} min="1" max="120" />
                </div>
                
                <div className="blood-pressure-group">
                  <label>Blood Pressure (mmHg)</label>
                  <div className="bp-inputs">
                    <input type="number" name="systolic_bp" value={formData.systolic_bp} onChange={handleInputChange} min="70" max="250" placeholder="Systolic" />
                    <span>/</span>
                    <input type="number" name="diastolic_bp" value={formData.diastolic_bp} onChange={handleInputChange} min="40" max="150" placeholder="Diastolic" />
                  </div>
                  <div className="bp-display">
                    Current: {formData.systolic_bp}/{formData.diastolic_bp} mmHg
                    {formData.systolic_bp < 120 && formData.diastolic_bp < 80 && <span className="bp-status normal">Normal</span>}
                    {(formData.systolic_bp >= 120 || formData.diastolic_bp >= 80) && <span className="bp-status elevated">Elevated</span>}
                    {(formData.systolic_bp >= 130 || formData.diastolic_bp >= 80) && <span className="bp-status high">High</span>}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "urine" && (
              <div className="input-grid">
                <div className="input-group">
                  <label>Specific Gravity</label>
                  <input type="number" step="0.001" name="specific_gravity" value={formData.specific_gravity} onChange={handleInputChange} min="1.000" max="1.040" />
                </div>
                
                <div className="input-group">
                  <label>Albumin (0-5)</label>
                  <input type="number" name="albumin" value={formData.albumin} onChange={handleInputChange} min="0" max="5" />
                </div>
                
                <div className="input-group">
                  <label>Sugar (0-5)</label>
                  <input type="number" name="sugar" value={formData.sugar} onChange={handleInputChange} min="0" max="5" />
                </div>
                
                <div className="input-group">
                  <label>Red Blood Cells</label>
                  <select name="red_blood_cells" value={getSelectValue("red_blood_cells")} onChange={handleSelectChange}>
                    <option value="normal">Normal</option>
                    <option value="abnormal">Abnormal</option>
                  </select>
                </div>
                
                <div className="input-group">
                  <label>Pus Cell</label>
                  <select name="pus_cell" value={getSelectValue("pus_cell")} onChange={handleSelectChange}>
                    <option value="normal">Normal</option>
                    <option value="abnormal">Abnormal</option>
                  </select>
                </div>
                
                <div className="input-group">
                  <label>Pus Cell Clumps</label>
                  <select name="pus_cell_clumps" value={getSelectValue("pus_cell_clumps")} onChange={handleSelectChange}>
                    <option value="notpresent">Not Present</option>
                    <option value="present">Present</option>
                  </select>
                </div>
                
                <div className="input-group">
                  <label>Bacteria</label>
                  <select name="bacteria" value={getSelectValue("bacteria")} onChange={handleSelectChange}>
                    <option value="notpresent">Not Present</option>
                    <option value="present">Present</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === "blood" && (
              <div className="input-grid">
                <div className="input-group">
                  <label>Blood Glucose (mg/dL)</label>
                  <input type="number" name="blood_glucose_random" value={formData.blood_glucose_random} onChange={handleInputChange} min="20" max="500" />
                </div>
                
                <div className="input-group">
                  <label>Blood Urea (mg/dL)</label>
                  <input type="number" name="blood_urea" value={formData.blood_urea} onChange={handleInputChange} min="5" max="300" />
                </div>
                
                <div className="input-group">
                  <label>Serum Creatinine (mg/dL)</label>
                  <input type="number" step="0.01" name="serum_creatinine" value={formData.serum_creatinine} onChange={handleInputChange} min="0.2" max="15" />
                </div>
                
                <div className="input-group">
                  <label>Sodium (mEq/L)</label>
                  <input type="number" name="sodium" value={formData.sodium} onChange={handleInputChange} min="100" max="160" />
                </div>
                
                <div className="input-group">
                  <label>Potassium (mEq/L)</label>
                  <input type="number" step="0.1" name="potassium" value={formData.potassium} onChange={handleInputChange} min="2.0" max="8.0" />
                </div>
                
                <div className="input-group">
                  <label>Hemoglobin (g/dL)</label>
                  <input type="number" step="0.1" name="hemoglobin" value={formData.hemoglobin} onChange={handleInputChange} min="3" max="20" />
                </div>
                
                <div className="input-group">
                  <label>Packed Cell Volume (%)</label>
                  <input type="number" name="packed_cell_volume" value={formData.packed_cell_volume} onChange={handleInputChange} min="10" max="60" />
                </div>
                
                <div className="input-group">
                  <label>White Blood Cells (cmm)</label>
                  <input type="number" name="white_blood_cell_count" value={formData.white_blood_cell_count} onChange={handleInputChange} min="1000" max="50000" />
                </div>
                
                <div className="input-group">
                  <label>Red Blood Cells (millions/cmm)</label>
                  <input type="number" step="0.01" name="red_blood_cell_count" value={formData.red_blood_cell_count} onChange={handleInputChange} min="2.00" max="8.00" />
                </div>
              </div>
            )}

            {activeTab === "history" && (
              <div className="input-grid">
                <div className="input-group">
                  <label>Hypertension</label>
                  <select name="hypertension" value={getSelectValue("hypertension")} onChange={handleSelectChange}>
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </div>
                
                <div className="input-group">
                  <label>Diabetes Mellitus</label>
                  <select name="diabetes_mellitus" value={getSelectValue("diabetes_mellitus")} onChange={handleSelectChange}>
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </div>
                
                <div className="input-group">
                  <label>Coronary Artery Disease</label>
                  <select name="coronary_artery_disease" value={getSelectValue("coronary_artery_disease")} onChange={handleSelectChange}>
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </div>
                
                <div className="input-group">
                  <label>Appetite</label>
                  <select name="appetite" value={getSelectValue("appetite")} onChange={handleSelectChange}>
                    <option value="good">Good</option>
                    <option value="poor">Poor</option>
                  </select>
                </div>
                
                <div className="input-group">
                  <label>Pedal Edema</label>
                  <select name="pedal_edema" value={getSelectValue("pedal_edema")} onChange={handleSelectChange}>
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </div>
                
                <div className="input-group">
                  <label>Anemia</label>
                  <select name="anemia" value={getSelectValue("anemia")} onChange={handleSelectChange}>
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="action-buttons">
            <button className="secondary-btn" onClick={resetForm} disabled={loading}>
              Reset to Defaults
            </button>
            <button className="primary-btn" onClick={predict} disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Predicting...
                </>
              ) : `Predict with ${modelName}`}
            </button>
          </div>
        </>
      )}

      {activeMainTab === "model-info" && (
        <div className="model-info-container">
          <h2>{modelName} Model Performance</h2>
          <div className="model-stats-grid">
            <div className="stat-card">
              <h3>Accuracy</h3>
              <div className="stat-value accuracy">{currentModelData.accuracy}</div>
              <p>Test set (n=80)</p>
            </div>
            <div className="stat-card">
              <h3>ROC AUC</h3>
              <div className="stat-value auc">{currentModelData.auc}</div>
              <p>Perfect discrimination</p>
            </div>
            <div className="stat-card">
              <h3>F1 Score</h3>
              <div className="stat-value f1">{currentModelData.f1}</div>
              <p>Harmonic mean</p>
            </div>
          </div>
          
          <div className="confusion-matrix">
            <h3>Confusion Matrix</h3>
            <div className="matrix-grid">
              <div className="matrix-cell header">Actual/Predicted</div>
              <div className="matrix-cell header">No CKD</div>
              <div className="matrix-cell header">CKD</div>
              
              <div className="matrix-cell header">No CKD</div>
              <div className="matrix-cell true-neg">{currentModelData.confusion_matrix?.[0]?.[0] || 30}</div>
              <div className="matrix-cell false-pos">{currentModelData.confusion_matrix?.[0]?.[1] || 0}</div>
              
              <div className="matrix-cell header">CKD</div>
              <div className="matrix-cell false-neg">{currentModelData.confusion_matrix?.[1]?.[0] || 0}</div>
              <div className="matrix-cell true-pos">{currentModelData.confusion_matrix?.[1]?.[1] || 50}</div>
            </div>
          </div>
          
          <div className="feature-importance">
            <h3>Top 5 Features</h3>
            {currentModelData.top_features?.map((feature, index) => (
              <div key={index} className="feature-item">
                <span className="feature-name">{feature.name}</span>
                <span className="feature-importance-value">{feature.importance > 0 ? '+' : ''}{feature.importance.toFixed(3)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeMainTab === "results" && result && (
        <div className="result-card">
          <div className="result-header">
            <h2>Prediction Results</h2>
            <div className={`risk-badge ${result.prediction === 1 ? 'high-risk' : 'low-risk'}`}>
              {result.prediction === 1 ? 'HIGH RISK' : 'LOW RISK'}
            </div>
          </div>
          
          <div className="result-details">
            <div className="result-row">
              <span className="label">Model:</span>
              <span className="value">{result.model}</span>
            </div>
            
            <div className="result-row">
              <span className="label">Prediction:</span>
              <span className={`value ${result.prediction === 1 ? 'positive' : 'negative'}`}>
                {result.prediction === 1 ? 'CKD Detected' : 'No CKD Detected'}
              </span>
            </div>
            
            <div className="result-row">
              <span className="label">Confidence:</span>
              <span className="value">{(result.probability * 100).toFixed(1)}%</span>
            </div>
            
            <div className="confidence-meter">
              <div className="meter-bar">
                <div 
                  className="meter-fill" 
                  style={{ width: `${result.probability * 100}%` }}
                ></div>
              </div>
              <div className="meter-labels">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>
            
            <div className="recommendations">
              <h3>Clinical Recommendations</h3>
              <p>
                {result.prediction === 1 
                  ? 'Consider referral to nephrology for further evaluation. Monitor renal function every 3 months. Implement blood pressure control and consider ACE inhibitors/ARBs if appropriate.'
                  : 'Maintain annual kidney function screening. Encourage healthy lifestyle with proper hydration and blood pressure management.'
                }
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <Router>
      <div className="app-container">
        <nav className="navbar">
          <div className="nav-brand">
            <span className="brand-icon">🩺</span>
            <h2>RenalGuard CKD Predictor</h2>
          </div>
          <div className="nav-links">
            <Link to="/">Home</Link>
            <Link to="/xgboost">XGBoost</Link>
            <Link to="/random-forest">Random Forest</Link>
            <Link to="/logistic-regression">Logistic Regression</Link>
          </div>
        </nav>
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/xgboost" element={<PredictionForm modelName="XGBoost" endpoint="xgboost" />} />
            <Route path="/random-forest" element={<PredictionForm modelName="Random Forest" endpoint="randomforest" />} />
            <Route path="/logistic-regression" element={<PredictionForm modelName="Logistic Regression" endpoint="logistic" />} />
          </Routes>
        </main>
        
        <footer className="footer">
          <p>RenalGuard CKD Predictor v1.0 • For educational and research purposes only</p>
          <p>Not for clinical decision-making • Consult healthcare professionals for medical advice</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;