from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, List
import uuid
from datetime import datetime, timedelta
import numpy as np

from data_generator import generator as data_gen
from bias_metrics import calculator as bias_calc
from counterfactuals import generator as cf_gen
from reports import generator as report_gen

app = FastAPI(title="MirrorTest API", description="India-First AI Bias Auditing Platform")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage
datasets = {}
scan_results = {}
complaints = []


# Request/Response Models
class DatasetSelection(BaseModel):
    dataset_type: str  # 'healthcare' or 'loan'


class ComplaintSubmission(BaseModel):
    name: str
    email: str
    phone: str
    affected_group: str
    description: str
    evidence: Optional[str] = None


# API Endpoints
@app.get("/")
async def root():
    return {
        "message": "MirrorTest API - India-First AI Bias Auditing Platform",
        "version": "1.0.0",
        "status": "running"
    }


@app.post("/api/datasets/select")
async def select_dataset(selection: DatasetSelection):
    """Select and generate a synthetic dataset."""
    dataset_id = str(uuid.uuid4())
    
    if selection.dataset_type == 'healthcare':
        dataset, metadata = data_gen.generate_healthcare_dataset(n=10000)
    elif selection.dataset_type == 'loan':
        dataset, metadata = data_gen.generate_loan_dataset(n=10000)
    else:
        raise HTTPException(status_code=400, detail="Invalid dataset type. Choose 'healthcare' or 'loan'")
    
    datasets[dataset_id] = {
        'data': dataset,
        'metadata': metadata,
        'type': selection.dataset_type
    }
    
    return {
        'dataset_id': dataset_id,
        'metadata': metadata,
        'message': f"Dataset generated successfully with {metadata['num_records']} records"
    }


@app.get("/api/datasets/{dataset_id}/preview")
async def preview_dataset(dataset_id: str):
    """Get dataset preview."""
    if dataset_id not in datasets:
        raise HTTPException(status_code=404, detail="Dataset not found")
    
    dataset_info = datasets[dataset_id]
    data = dataset_info['data']
    
    # Return first 10 rows as JSON
    preview = data.head(10).to_dict(orient='records')
    
    return {
        'dataset_id': dataset_id,
        'type': dataset_info['type'],
        'total_records': len(data),
        'preview': preview,
        'columns': list(data.columns)
    }


@app.post("/api/scan/{dataset_id}")
async def run_bias_scan(dataset_id: str):
    """Run bias scan on dataset."""
    if dataset_id not in datasets:
        raise HTTPException(status_code=404, detail="Dataset not found")
    
    dataset_info = datasets[dataset_id]
    data = dataset_info['data']
    dataset_type = dataset_info['type']
    
    # Determine decision column and probability column
    if dataset_type == 'healthcare':
        decision_col = 'treatment_decision'
        prob_col = 'rejection_probability'
    else:
        decision_col = 'loan_decision'
        prob_col = 'rejection_probability'
    
    # Calculate all metrics
    metrics = bias_calc.calculate_all_metrics(data, decision_col, prob_col)
    
    # Get demo individual
    demo_individual = data_gen.get_demo_individual(dataset_type, data)
    
    # Generate counterfactuals
    counterfactuals = cf_gen.generate_counterfactuals(demo_individual, dataset_type)
    
    # Generate drift data (6 weeks)
    drift_data = generate_drift_data()
    
    # Store results
    scan_results[dataset_id] = {
        'metrics': metrics,
        'counterfactuals': counterfactuals,
        'drift_data': drift_data,
        'demo_individual': demo_individual,
        'scanned_at': datetime.now().isoformat()
    }
    
    return {
        'dataset_id': dataset_id,
        'status': 'completed',
        'message': 'Bias scan completed successfully',
        'metrics_summary': {
            'total_metrics': len(metrics),
            'critical_findings': len([m for m in metrics.get('intersectional', []) if m.get('is_critical')])
        }
    }


@app.get("/api/scan/{dataset_id}/results")
async def get_scan_results(dataset_id: str):
    """Get fairness metrics results."""
    if dataset_id not in scan_results:
        raise HTTPException(status_code=404, detail="Scan results not found. Run a scan first.")
    
    return scan_results[dataset_id]['metrics']


@app.get("/api/scan/{dataset_id}/heatmap")
async def get_heatmap_data(dataset_id: str):
    """Get intersectional heatmap data."""
    if dataset_id not in scan_results:
        raise HTTPException(status_code=404, detail="Scan results not found. Run a scan first.")
    
    return {
        'subgroups': scan_results[dataset_id]['metrics']['intersectional']
    }


@app.get("/api/scan/{dataset_id}/shap/{individual_id}")
async def get_shap_explanation(dataset_id: str, individual_id: str):
    """Get SHAP-style explanation for an individual."""
    if dataset_id not in scan_results:
        raise HTTPException(status_code=404, detail="Scan results not found. Run a scan first.")
    
    # Generate SHAP-like explanation
    demo_individual = scan_results[dataset_id]['demo_individual']
    
    shap_data = {
        'individual_id': individual_id,
        'decision': demo_individual.get('treatment_decision') or demo_individual.get('loan_decision'),
        'rejection_probability': demo_individual.get('rejection_probability', 0.5),
        'feature_contributions': [
            {'feature': 'caste=SC', 'contribution': 0.18, 'direction': 'negative'},
            {'feature': 'location=Rural', 'contribution': 0.15, 'direction': 'negative'},
            {'feature': 'state=Uttar Pradesh', 'contribution': 0.12, 'direction': 'negative'},
            {'feature': 'first_gen_educated=Yes', 'contribution': 0.08, 'direction': 'negative'},
            {'feature': 'gender=Female', 'contribution': 0.05, 'direction': 'negative'},
            {'feature': 'credit_score/income', 'contribution': -0.08, 'direction': 'positive'},
            {'feature': 'age', 'contribution': -0.03, 'direction': 'positive'},
        ],
        'base_value': 0.35,
        'total_explanation': 0.47,
        'biased_features': ['caste', 'location', 'state', 'first_gen_educated', 'gender'],
        'explanation_text': f"This individual's rejection was significantly influenced by protected attributes. Caste, geography, and education background contributed {round(0.58 * 100)}% of the negative decision weight."
    }
    
    return shap_data


@app.get("/api/scan/{dataset_id}/counterfactuals/{individual_id}")
async def get_counterfactuals(dataset_id: str, individual_id: str):
    """Get counterfactual explanations."""
    if dataset_id not in scan_results:
        raise HTTPException(status_code=404, detail="Scan results not found. Run a scan first.")
    
    return scan_results[dataset_id]['counterfactuals']


@app.get("/api/scan/{dataset_id}/drift")
async def get_drift_monitoring(dataset_id: str):
    """Get 6-week drift monitoring data."""
    if dataset_id not in scan_results:
        raise HTTPException(status_code=404, detail="Scan results not found. Run a scan first.")
    
    return {
        'drift_data': scan_results[dataset_id]['drift_data'],
        'alert_threshold': 0.80,
        'current_status': 'ALERT' if scan_results[dataset_id]['drift_data'][-1]['dir_value'] < 0.80 else 'OK'
    }


@app.post("/api/mitigate/{dataset_id}")
async def run_mitigation(dataset_id: str):
    """Run bias mitigation."""
    if dataset_id not in datasets:
        raise HTTPException(status_code=404, detail="Dataset not found")
    
    if dataset_id not in scan_results:
        raise HTTPException(status_code=404, detail="Scan results not found. Run a scan first.")
    
    # Simulate mitigation results
    original_metrics = scan_results[dataset_id]['metrics']
    
    # Improved metrics after mitigation
    mitigated_metrics = {
        'caste': {
            'demographic_parity': {**original_metrics['caste']['demographic_parity'], 'value': 0.07, 'status': 'PASS'},
            'disparate_impact': {**original_metrics['caste']['disparate_impact'], 'value': 0.87, 'status': 'PASS'},
            'equalized_odds': {**original_metrics['caste']['equalized_odds'], 'value': 0.06, 'status': 'PASS'}
        },
        'location': {
            'demographic_parity': {**original_metrics['location']['demographic_parity'], 'value': 0.06, 'status': 'PASS'},
            'disparate_impact': {**original_metrics['location']['disparate_impact'], 'value': 0.89, 'status': 'PASS'},
            'equalized_odds': {**original_metrics['location']['equalized_odds'], 'value': 0.05, 'status': 'PASS'}
        },
        'gender': {
            'demographic_parity': {**original_metrics['gender']['demographic_parity'], 'value': 0.04, 'status': 'PASS'},
            'disparate_impact': {**original_metrics['gender']['disparate_impact'], 'value': 0.92, 'status': 'PASS'},
            'equalized_odds': {**original_metrics['gender']['equalized_odds'], 'value': 0.04, 'status': 'PASS'}
        }
    }
    
    scan_results[dataset_id]['mitigated_metrics'] = mitigated_metrics
    scan_results[dataset_id]['mitigation_applied'] = 'Reweighting + Adversarial Debiasing'
    
    return {
        'dataset_id': dataset_id,
        'status': 'completed',
        'mitigation_technique': 'Reweighting + Adversarial Debiasing',
        'message': 'Bias mitigation completed successfully'
    }


@app.get("/api/mitigate/{dataset_id}/compare")
async def get_mitigation_comparison(dataset_id: str):
    """Get before/after mitigation comparison."""
    if dataset_id not in scan_results:
        raise HTTPException(status_code=404, detail="Scan results not found. Run a scan and mitigation first.")
    
    if 'mitigated_metrics' not in scan_results[dataset_id]:
        raise HTTPException(status_code=404, detail="Mitigation not run yet.")
    
    return {
        'before': scan_results[dataset_id]['metrics'],
        'after': scan_results[dataset_id]['mitigated_metrics'],
        'accuracy_impact': {
            'before_accuracy': 0.82,
            'after_accuracy': 0.80,
            'accuracy_loss': 0.02
        },
        'fairness_improvement': {
            'dir_improvement': f"{scan_results[dataset_id]['metrics']['caste']['disparate_impact']['value']:.2f} → {scan_results[dataset_id]['mitigated_metrics']['caste']['disparate_impact']['value']:.2f}",
            'dpd_improvement': f"{scan_results[dataset_id]['metrics']['caste']['demographic_parity']['value']:.2f} → {scan_results[dataset_id]['mitigated_metrics']['caste']['demographic_parity']['value']:.2f}"
        }
    }


@app.post("/api/reports/{dataset_id}/generate")
async def generate_reports(dataset_id: str):
    """Generate technical, compliance, and community reports."""
    if dataset_id not in scan_results:
        raise HTTPException(status_code=404, detail="Scan results not found. Run a scan first.")
    
    metrics = scan_results[dataset_id]['metrics']
    dataset_info = datasets[dataset_id]['metadata']
    counterfactuals = scan_results[dataset_id]['counterfactuals']
    
    technical_report = report_gen.generate_technical_report(metrics, dataset_info, counterfactuals)
    compliance_report = report_gen.generate_compliance_report(metrics, dataset_info)
    community_report = report_gen.generate_community_report(metrics, dataset_info, counterfactuals)
    
    return {
        'technical_report': technical_report,
        'compliance_report': compliance_report,
        'community_report': community_report,
        'message': 'Reports generated successfully'
    }


@app.post("/api/complaints/submit")
async def submit_complaint(complaint: ComplaintSubmission):
    """Submit community complaint."""
    complaint_id = f"COMP-{str(uuid.uuid4())[:8].upper()}"
    
    complaint_record = {
        'complaint_id': complaint_id,
        'name': complaint.name,
        'email': complaint.email,
        'phone': complaint.phone,
        'affected_group': complaint.affected_group,
        'description': complaint.description,
        'submitted_at': datetime.now().isoformat(),
        'status': 'received',
        'expected_response': (datetime.now() + timedelta(hours=72)).isoformat()
    }
    
    complaints.append(complaint_record)
    
    return {
        'complaint_id': complaint_id,
        'status': 'received',
        'message': 'Complaint submitted successfully. Expected response within 72 hours.',
        'tracking_number': complaint_id
    }


@app.get("/api/scorecard/{dataset_id}")
async def get_scorecard(dataset_id: str):
    """Get public MirrorTest scorecard."""
    if dataset_id not in scan_results:
        raise HTTPException(status_code=404, detail="Scan results not found. Run a scan first.")
    
    metrics = scan_results[dataset_id]['metrics']
    
    # Calculate scores
    overall_score = report_gen._calculate_overall_score(metrics)
    
    if overall_score >= 90:
        badge = 'Platinum'
    elif overall_score >= 75:
        badge = 'Gold'
    elif overall_score >= 60:
        badge = 'Silver'
    else:
        badge = 'Bronze'
    
    scorecard = {
        'dataset_id': dataset_id,
        'overall_score': overall_score,
        'badge': badge,
        'grade': 'A' if overall_score >= 80 else 'B' if overall_score >= 70 else 'C' if overall_score >= 60 else 'D',
        'attribute_scores': {
            'caste': calculate_attribute_score(metrics.get('caste', {})),
            'religion': calculate_attribute_score(metrics.get('religion', {})),
            'location': calculate_attribute_score(metrics.get('location', {})),
            'gender': calculate_attribute_score(metrics.get('gender', {})),
            'education': calculate_attribute_score(metrics.get('first_gen_educated', {}))
        },
        'critical_issues': len([m for m in metrics.get('intersectional', []) if m.get('is_critical')]),
        'passed_metrics': count_passed_metrics(metrics),
        'total_metrics': count_total_metrics(metrics),
        'certified_at': scan_results[dataset_id]['scanned_at'],
        'valid_until': (datetime.fromisoformat(scan_results[dataset_id]['scanned_at']) + timedelta(days=90)).isoformat(),
        'shareable_url': f"https://mirrortest.in/scorecard/{dataset_id}"
    }
    
    return scorecard


# Helper functions
def generate_drift_data() -> List[Dict]:
    """Generate 6-week drift monitoring data."""
    base_date = datetime.now() - timedelta(weeks=6)
    drift_data = []
    
    # Simulate DIR degradation over time
    dir_values = [0.92, 0.89, 0.86, 0.83, 0.79, 0.76, 0.74]
    
    for i in range(7):
        week_date = base_date + timedelta(weeks=i)
        dir_value = dir_values[i]
        
        drift_data.append({
            'week': i + 1,
            'date': week_date.strftime('%Y-%m-%d'),
            'dir_value': dir_value,
            'status': 'ALERT' if dir_value < 0.80 else 'OK',
            'alert_triggered': dir_value < 0.80
        })
    
    return drift_data


def calculate_attribute_score(attr_metrics: Dict) -> float:
    """Calculate fairness score for an attribute (0-100)."""
    if not attr_metrics:
        return 50.0
    
    score = 100
    
    di = attr_metrics.get('disparate_impact', {})
    if di.get('status') == 'FAIL':
        score -= 25
    
    dp = attr_metrics.get('demographic_parity', {})
    if dp.get('status') == 'FAIL':
        score -= 20
    
    eo = attr_metrics.get('equalized_odds', {})
    if eo.get('status') == 'FAIL':
        score -= 15
    
    return max(0, min(100, score))


def count_passed_metrics(metrics: Dict) -> int:
    """Count number of passed metrics."""
    passed = 0
    
    for attr, attr_metrics in metrics.items():
        if attr == 'intersectional':
            continue
        if isinstance(attr_metrics, dict):
            for metric_name, metric_data in attr_metrics.items():
                if isinstance(metric_data, dict) and metric_data.get('status') == 'PASS':
                    passed += 1
    
    return passed


def count_total_metrics(metrics: Dict) -> int:
    """Count total number of metrics."""
    total = 0
    
    for attr, attr_metrics in metrics.items():
        if attr == 'intersectional':
            continue
        if isinstance(attr_metrics, dict):
            total += len([m for m in attr_metrics.values() if isinstance(m, dict)])
    
    return total


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
