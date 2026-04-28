# MirrorTest - India-First AI Bias Auditing Platform

A comprehensive hackathon-ready prototype for auditing bias in AI/ML systems with Indian context.

## 🎯 Features

- **Synthetic Dataset Generation**: Healthcare and Loan datasets with Indian protected attributes
- **Comprehensive Bias Scanning**: 5 fairness metrics across 7 protected attributes
- **Intersectional Analysis**: Heatmap showing compounded bias across multiple attributes
- **SHAP-style Explanations**: Individual-level bias attribution
- **Counterfactual Analysis**: "What-if" scenarios proving discrimination
- **6-Week Drift Monitoring**: Track bias degradation over time with alerts
- **Bias Mitigation**: Before/after comparison with accuracy trade-offs
- **Report Generation**: Technical, compliance (DPDP Act 2023), and community reports
- **Public Scorecard**: Transparent fairness certification with badge system
- **Community Complaint Portal**: Grievance intake and tracking system

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Python 3.9+
- npm or yarn

### Backend Setup

```bash
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server
python main.py
```

Backend will run on `http://localhost:8000`

### Frontend Setup

```bash
cd frontend

# Install dependencies (already installed if you followed the setup)
npm install

# Start development server
npm run dev
```

Frontend will run on `http://localhost:3000`

## 📋 4-Minute Demo Flow

1. **Dashboard** (30 seconds)
   - Select "Healthcare Dataset" or "Loan Dataset"
   - Click "Run Comprehensive Bias Scan"

2. **Audit Results** (90 seconds)
   - View fairness metrics (DIR, Demographic Parity, etc.)
   - Examine intersectional heatmap highlighting "Rural SC Women from UP/Bihar"
   - Review SHAP explanation for rejected individual
   - See counterfactuals proving caste/geography changed decision
   - Check 6-week drift monitoring with DIR alerts

3. **Bias Mitigation** (30 seconds)
   - Click "Run Bias Mitigation"
   - View before/after comparison showing DIR improvement

4. **Reports** (30 seconds)
   - Generate technical, compliance, and community reports
   - Preview report content
   - Chat with AI bias investigator

5. **Scorecard & Complaints** (30 seconds)
   - View public fairness scorecard with badge
   - Demonstrate community complaint filing

## 🇮🇳 Indian Protected Attributes

The platform audits bias across:
- **Caste**: SC, ST, OBC, General
- **Religion**: Hindu, Muslim, Christian, Sikh, Buddhist, Other
- **State**: 15 major Indian states with realistic demographics
- **Language Group**: Indo-Aryan, Dravidian, Tibeto-Burman, Austroasiatic
- **Location**: Urban, Semi-Urban, Rural
- **Gender**: Male, Female, Other
- **First-Generation Educated**: Yes/No

## 📊 Fairness Metrics

1. **Disparate Impact Ratio (DIR)**: Ratio of adverse outcome rates (threshold: ≥ 0.80)
2. **Demographic Parity Difference**: Difference in rejection rates (threshold: ≤ 0.10)
3. **Equalized Odds Difference**: TPR and FPR balance across groups
4. **Calibration Error**: Predicted vs actual probability alignment
5. **Intersectional Bias Analysis**: Compound discrimination detection

## 🏗️ Architecture

```
MirrorTest/
├── backend/                 # Python FastAPI
│   ├── main.py             # API endpoints
│   ├── data_generator.py   # Synthetic data with bias
│   ├── bias_metrics.py     # Fairness calculations
│   ├── counterfactuals.py  # Counterfactual generation
│   └── reports.py          # Report generation
│
└── frontend/               # Next.js + TypeScript
    └── src/
        ├── app/            # Pages (Dashboard, Audit, Reports, etc.)
        ├── lib/            # API client
        └── components/     # Reusable UI components
```

## 🎨 Tech Stack

- **Frontend**: Next.js 14, TypeScript, TailwindCSS, Recharts, Lucide Icons
- **Backend**: FastAPI, Pandas, NumPy
- **Charts**: Recharts for line charts, bar charts
- **Styling**: TailwindCSS with custom primary color palette

## 📁 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/datasets/select` | Select synthetic dataset |
| POST | `/api/scan/{id}` | Run bias scan |
| GET | `/api/scan/{id}/results` | Get fairness metrics |
| GET | `/api/scan/{id}/heatmap` | Get intersectional heatmap |
| GET | `/api/scan/{id}/shap/{ind_id}` | Get SHAP explanation |
| GET | `/api/scan/{id}/counterfactuals/{ind_id}` | Get counterfactuals |
| GET | `/api/scan/{id}/drift` | Get 6-week drift data |
| POST | `/api/mitigate/{id}` | Run bias mitigation |
| GET | `/api/mitigate/{id}/compare` | Get before/after comparison |
| POST | `/api/reports/{id}/generate` | Generate all reports |
| POST | `/api/complaints/submit` | Submit community complaint |
| GET | `/api/scorecard/{id}` | Get public scorecard |

## 🔍 Key Highlights for Judges

### Realistic Bias Patterns
- Rural SC/ST women face 30%+ higher rejection rates
- Geographic bias against UP, Bihar, Eastern states
- Intersectional amplification (caste + gender + location = compounded bias)

### Regulatory Compliance
- Aligned with India's DPDP Act 2023
- Constitutional protections (Articles 15, 16)
- Algorithmic transparency requirements

### Actionable Insights
- Counterfactuals prove discrimination
- Mitigation techniques with <2% accuracy loss
- Continuous monitoring with automated alerts

### Community Impact
- Multi-language complaint portal
- 72-hour grievance resolution SLA
- Public transparency scorecard

## 🎯 Demo Tips

1. **Start with Healthcare dataset** - More relatable for judges
2. **Focus on the intersectional heatmap** - Shows critical subgroup clearly
3. **Highlight counterfactuals** - "If caste changed, decision flips" is powerful
4. **Show drift monitoring** - Demonstrates production readiness
5. **End with community portal** - Shows real-world impact

## 📝 Synthetic Data Details

### Healthcare Dataset
- 10,000 patient records
- Features: age, income, insurance type, hospital distance, comorbidities
- Embedded bias: Rural SC/ST get 30% lower treatment approval rates

### Loan Dataset
- 10,000 applicant records  
- Features: credit score, income, employment type, loan amount, debt
- Embedded bias: Certain castes/states face higher rejection despite similar profiles

## 🛡️ Bias Mitigation Techniques

The platform simulates:
1. **Reweighting**: Balancing training data distribution
2. **Adversarial Debiasing**: Removing protected attribute signals
3. **Threshold Adjustment**: Group-specific decision thresholds

Results: DIR improvement from 0.65 → 0.85 with <2% accuracy loss

## 📞 Support

For questions or issues:
- Email: support@mirrortest.in
- Documentation: See API endpoint table above

## 📄 License

This is a hackathon prototype for demonstration purposes.

---

**Built for transparency, accountability, and justice in AI systems.**

🇮🇳 Made in India, for India's diverse population.
# mirror_test
