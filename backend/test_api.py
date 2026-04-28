# -*- coding: utf-8 -*-
import sys
import io

# Set stdout to UTF-8
if sys.platform == 'win32':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

"""
API Endpoint Verification Script
Tests all MirrorTest API endpoints to ensure they're working correctly.
"""

import requests
import json
import time

BASE_URL = "http://localhost:8000"
dataset_id = None

def print_section(title):
    print(f"\n{'='*60}")
    print(f"  {title}")
    print(f"{'='*60}")

def print_result(endpoint, status, data=None, error=None):
    icon = "✅" if status else "❌"
    print(f"{icon} {endpoint}")
    if error:
        print(f"   └─ Error: {error}")
    if data and status:
        if isinstance(data, dict):
            # Print key fields
            for key, value in list(data.items())[:3]:
                if isinstance(value, (str, int, float, bool)):
                    print(f"   └─ {key}: {value}")
        elif isinstance(data, list):
            print(f"   └─ {len(data)} items")

def test_root():
    print_section("1. Root Endpoint")
    try:
        r = requests.get(f"{BASE_URL}/")
        print_result("GET /", r.status_code == 200, r.json())
        return r.status_code == 200
    except Exception as e:
        print_result("GET /", False, str(e))
        return False

def test_select_dataset():
    global dataset_id
    print_section("2. Dataset Selection")
    
    for dataset_type in ['healthcare', 'loan']:
        try:
            r = requests.post(
                f"{BASE_URL}/api/datasets/select",
                json={"dataset_type": dataset_type}
            )
            success = r.status_code == 200
            if success:
                print_result(f"POST /api/datasets/select ({dataset_type})", success, r.json())
            else:
                print_result(f"POST /api/datasets/select ({dataset_type})", success, error=f"Status: {r.status_code}, Response: {r.text[:200]}")
            
            if success and dataset_type == 'healthcare':
                dataset_id = r.json()['dataset_id']
                print(f"   └─ Dataset ID: {dataset_id}")
            
            if not success:
                return False
        except Exception as e:
            print_result(f"POST /api/datasets/select ({dataset_type})", False, error=str(e))
            return False
    
    return True

def test_preview_dataset():
    print_section("3. Dataset Preview")
    if not dataset_id:
        print_result("GET /api/datasets/{{id}}/preview", False, "No dataset ID")
        return False
    
    try:
        r = requests.get(f"{BASE_URL}/api/datasets/{dataset_id}/preview")
        success = r.status_code == 200
        data = r.json()
        print_result("GET /api/datasets/{id}/preview", success, {
            'total_records': data.get('total_records'),
            'columns': len(data.get('columns', []))
        })
        return success
    except Exception as e:
        print_result("GET /api/datasets/{id}/preview", False, str(e))
        return False

def test_run_scan():
    print_section("4. Run Bias Scan")
    if not dataset_id:
        print_result("POST /api/scan/{id}", False, "No dataset ID")
        return False
    
    try:
        r = requests.post(f"{BASE_URL}/api/scan/{dataset_id}")
        success = r.status_code == 200
        print_result("POST /api/scan/{id}", success, r.json())
        return success
    except Exception as e:
        print_result("POST /api/scan/{id}", False, str(e))
        return False

def test_scan_results():
    print_section("5. Get Scan Results")
    if not dataset_id:
        print_result("GET /api/scan/{id}/results", False, "No dataset ID")
        return False
    
    try:
        r = requests.get(f"{BASE_URL}/api/scan/{dataset_id}/results")
        success = r.status_code == 200
        data = r.json()
        
        if success:
            # Check for key metrics
            metrics_found = []
            for attr in ['caste', 'location', 'gender']:
                if attr in data:
                    metrics_found.append(attr)
            
            print_result("GET /api/scan/{id}/results", success, {
                'attributes_with_metrics': len(metrics_found),
                'has_intersectional': 'intersectional' in data,
                'has_calibration': 'calibration' in data
            })
        
        return success
    except Exception as e:
        print_result("GET /api/scan/{id}/results", False, str(e))
        return False

def test_heatmap():
    print_section("6. Get Intersectional Heatmap")
    if not dataset_id:
        print_result("GET /api/scan/{id}/heatmap", False, "No dataset ID")
        return False
    
    try:
        r = requests.get(f"{BASE_URL}/api/scan/{dataset_id}/heatmap")
        success = r.status_code == 200
        data = r.json()
        
        if success:
            subgroups = data.get('subgroups', [])
            critical_count = sum(1 for s in subgroups if s.get('is_critical'))
            
            print_result("GET /api/scan/{id}/heatmap", success, {
                'total_subgroups': len(subgroups),
                'critical_groups': critical_count
            })
        
        return success
    except Exception as e:
        print_result("GET /api/scan/{id}/heatmap", False, str(e))
        return False

def test_shap_explanation():
    print_section("7. Get SHAP Explanation")
    if not dataset_id:
        print_result("GET /api/scan/{id}/shap/{individual_id}", False, "No dataset ID")
        return False
    
    try:
        r = requests.get(f"{BASE_URL}/api/scan/{dataset_id}/shap/P0001")
        success = r.status_code == 200
        data = r.json()
        
        if success:
            print_result("GET /api/scan/{id}/shap/{individual_id}", success, {
                'individual_id': data.get('individual_id'),
                'decision': data.get('decision'),
                'feature_contributions': len(data.get('feature_contributions', []))
            })
        
        return success
    except Exception as e:
        print_result("GET /api/scan/{id}/shap/{individual_id}", False, str(e))
        return False

def test_counterfactuals():
    print_section("8. Get Counterfactuals")
    if not dataset_id:
        print_result("GET /api/scan/{id}/counterfactuals/{individual_id}", False, "No dataset ID")
        return False
    
    try:
        r = requests.get(f"{BASE_URL}/api/scan/{dataset_id}/counterfactuals/P0001")
        success = r.status_code == 200
        data = r.json()
        
        if success:
            counterfactuals = data.get('counterfactuals', [])
            decision_flips = sum(1 for cf in counterfactuals if cf.get('decision_flipped'))
            
            print_result("GET /api/scan/{id}/counterfactuals/{individual_id}", success, {
                'total_scenarios': len(counterfactuals),
                'decision_flips': decision_flips,
                'bias_evidence': data.get('bias_evidence')
            })
        
        return success
    except Exception as e:
        print_result("GET /api/scan/{id}/counterfactuals/{individual_id}", False, str(e))
        return False

def test_drift_monitoring():
    print_section("9. Get Drift Monitoring Data")
    if not dataset_id:
        print_result("GET /api/scan/{id}/drift", False, "No dataset ID")
        return False
    
    try:
        r = requests.get(f"{BASE_URL}/api/scan/{dataset_id}/drift")
        success = r.status_code == 200
        data = r.json()
        
        if success:
            drift_data = data.get('drift_data', [])
            alerts = sum(1 for d in drift_data if d.get('alert_triggered'))
            
            print_result("GET /api/scan/{id}/drift", success, {
                'weeks_tracked': len(drift_data),
                'alerts_triggered': alerts,
                'current_status': data.get('current_status')
            })
        
        return success
    except Exception as e:
        print_result("GET /api/scan/{id}/drift", False, str(e))
        return False

def test_mitigation():
    print_section("10. Run Bias Mitigation")
    if not dataset_id:
        print_result("POST /api/mitigate/{id}", False, "No dataset ID")
        return False
    
    try:
        r = requests.post(f"{BASE_URL}/api/mitigate/{dataset_id}")
        success = r.status_code == 200
        print_result("POST /api/mitigate/{id}", success, r.json())
        
        if not success:
            return False
        
        # Test comparison endpoint
        time.sleep(0.5)
        r2 = requests.get(f"{BASE_URL}/api/mitigate/{dataset_id}/compare")
        success2 = r2.status_code == 200
        
        if success2:
            comp_data = r2.json()
            print_result("GET /api/mitigate/{id}/compare", success2, {
                'has_before': 'before' in comp_data,
                'has_after': 'after' in comp_data,
                'accuracy_impact': 'accuracy_impact' in comp_data
            })
        
        return success and success2
    except Exception as e:
        print_result("POST /api/mitigate/{id}", False, str(e))
        return False

def test_reports():
    print_section("11. Generate Reports")
    if not dataset_id:
        print_result("POST /api/reports/{id}/generate", False, "No dataset ID")
        return False
    
    try:
        r = requests.post(f"{BASE_URL}/api/reports/{dataset_id}/generate")
        success = r.status_code == 200
        data = r.json()
        
        if success:
            print_result("POST /api/reports/{id}/generate", success, {
                'technical_report': 'technical_report' in data,
                'compliance_report': 'compliance_report' in data,
                'community_report': 'community_report' in data
            })
        
        return success
    except Exception as e:
        print_result("POST /api/reports/{id}/generate", False, str(e))
        return False

def test_complaints():
    print_section("12. Submit Community Complaint")
    
    try:
        complaint_data = {
            "name": "Test User",
            "email": "test@example.com",
            "phone": "+91 98765 43210",
            "affected_group": "caste",
            "description": "Testing complaint submission",
            "evidence": "Test evidence"
        }
        
        r = requests.post(
            f"{BASE_URL}/api/complaints/submit",
            json=complaint_data
        )
        success = r.status_code == 200
        data = r.json()
        
        if success:
            print_result("POST /api/complaints/submit", success, {
                'complaint_id': data.get('complaint_id'),
                'status': data.get('status'),
                'tracking_number': data.get('tracking_number')
            })
        
        return success
    except Exception as e:
        print_result("POST /api/complaints/submit", False, str(e))
        return False

def test_scorecard():
    print_section("13. Get Public Scorecard")
    if not dataset_id:
        print_result("GET /api/scorecard/{id}", False, "No dataset ID")
        return False
    
    try:
        r = requests.get(f"{BASE_URL}/api/scorecard/{dataset_id}")
        success = r.status_code == 200
        data = r.json()
        
        if success:
            print_result("GET /api/scorecard/{id}", success, {
                'overall_score': data.get('overall_score'),
                'badge': data.get('badge'),
                'grade': data.get('grade'),
                'critical_issues': data.get('critical_issues')
            })
        
        return success
    except Exception as e:
        print_result("GET /api/scorecard/{id}", False, str(e))
        return False

def main():
    print("\n" + "="*60)
    print("  MirrorTest API - Endpoint Verification")
    print("="*60)
    print(f"\nBackend URL: {BASE_URL}")
    print("Starting tests...\n")
    
    results = {}
    
    # Run all tests
    results['Root'] = test_root()
    results['Dataset Selection'] = test_select_dataset()
    results['Dataset Preview'] = test_preview_dataset()
    results['Run Bias Scan'] = test_run_scan()
    results['Scan Results'] = test_scan_results()
    results['Heatmap'] = test_heatmap()
    results['SHAP Explanation'] = test_shap_explanation()
    results['Counterfactuals'] = test_counterfactuals()
    results['Drift Monitoring'] = test_drift_monitoring()
    results['Mitigation'] = test_mitigation()
    results['Reports'] = test_reports()
    results['Complaints'] = test_complaints()
    results['Scorecard'] = test_scorecard()
    
    # Summary
    print_section("TEST SUMMARY")
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    
    for test_name, success in results.items():
        icon = "✅" if success else "❌"
        print(f"{icon} {test_name}")
    
    print(f"\n{'='*60}")
    print(f"  Results: {passed}/{total} tests passed")
    print(f"{'='*60}")
    
    if passed == total:
        print("\n🎉 All API endpoints are working correctly!")
        print("The backend is fully operational and ready for the frontend.\n")
    else:
        print(f"\n⚠️  {total - passed} test(s) failed. Please check the errors above.\n")
    
    return passed == total

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)
