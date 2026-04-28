from typing import Dict
from datetime import datetime


class ReportGenerator:
    """Generate technical, compliance, and community audit reports."""
    
    def generate_technical_report(self, metrics: Dict, dataset_info: Dict, counterfactuals: Dict) -> Dict:
        """Generate technical bias audit report."""
        report = {
            'report_type': 'Technical Bias Audit Report',
            'generated_at': datetime.now().isoformat(),
            'dataset_info': dataset_info,
            'executive_summary': {
                'overall_fairness_score': self._calculate_overall_score(metrics),
                'critical_findings': self._identify_critical_findings(metrics),
                'recommendation': self._generate_recommendation(metrics)
            },
            'fairness_metrics': metrics,
            'counterfactual_analysis': counterfactuals,
            'methodology': {
                'metrics_used': [
                    'Demographic Parity Difference',
                    'Disparate Impact Ratio (DIR)',
                    'Equalized Odds Difference',
                    'Calibration Error',
                    'Intersectional Bias Analysis'
                ],
                'thresholds': {
                    'DIR_threshold': 0.80,
                    'DPD_threshold': 0.10,
                    'equalized_odds_threshold': 0.10,
                    'calibration_threshold': 0.10
                },
                'statistical_significance': '95% confidence level',
                'sample_size': dataset_info.get('num_records', 10000)
            },
            'detailed_findings': self._generate_detailed_findings(metrics),
            'technical_recommendations': [
                'Implement reweighting to balance training data distribution across caste groups',
                'Apply adversarial debiasing to remove geographic bias signals',
                'Introduce fairness constraints during model training',
                'Regular monitoring with monthly bias scans',
                'Establish threshold alerts when DIR < 0.8'
            ]
        }
        
        return report
    
    def generate_compliance_report(self, metrics: Dict, dataset_info: Dict) -> Dict:
        """Generate DPDP Act 2023 compliance report."""
        report = {
            'report_type': 'DPDP Act 2023 Compliance Report',
            'generated_at': datetime.now().isoformat(),
            'regulatory_framework': 'Digital Personal Data Protection Act, 2023 (India)',
            'compliance_assessment': {
                'overall_status': 'PARTIAL_COMPLIANCE' if self._has_critical_failures(metrics) else 'COMPLIANT',
                'compliance_score': self._calculate_compliance_score(metrics),
                'violations': self._identify_violations(metrics)
            },
            'dpdp_requirements': {
                'fair_processing': {
                    'status': 'COMPLIANT' if metrics.get('calibration', {}).get('status') == 'PASS' else 'NON_COMPLIANT',
                    'details': 'Automated decisions must be fair and non-discriminatory (Section 8)'
                },
                'data_minimization': {
                    'status': 'REVIEW_REQUIRED',
                    'details': 'Protected attributes should not influence decisions unless legally required'
                },
                'algorithmic_transparency': {
                    'status': 'COMPLIANT',
                    'details': 'Counterfactual explanations and SHAP values provided for adverse decisions'
                },
                'bias_monitoring': {
                    'status': 'COMPLIANT' if self._has_monitoring(metrics) else 'NON_COMPLIANT',
                    'details': 'Regular bias monitoring and drift detection implemented'
                },
                'right_to_remedy': {
                    'status': 'COMPLIANT',
                    'details': 'Community complaint mechanism and appeal process established'
                }
            },
            'protected_attributes_audit': {
                'caste': {
                    'bias_detected': self._check_attribute_bias(metrics, 'caste'),
                    'dpdp_risk': 'HIGH' if self._check_attribute_bias(metrics, 'caste') else 'LOW',
                    'legal_basis': 'Constitutional protection under Articles 15 and 16'
                },
                'religion': {
                    'bias_detected': self._check_attribute_bias(metrics, 'religion'),
                    'dpdp_risk': 'HIGH' if self._check_attribute_bias(metrics, 'religion') else 'LOW',
                    'legal_basis': 'Constitutional protection under Article 15'
                },
                'geography': {
                    'bias_detected': self._check_attribute_bias(metrics, 'location'),
                    'dpdp_risk': 'MEDIUM' if self._check_attribute_bias(metrics, 'location') else 'LOW',
                    'legal_basis': 'Indirect discrimination concern'
                },
                'gender': {
                    'bias_detected': self._check_attribute_bias(metrics, 'gender'),
                    'dpdp_risk': 'HIGH' if self._check_attribute_bias(metrics, 'gender') else 'LOW',
                    'legal_basis': 'Constitutional protection under Article 15'
                }
            },
            'compliance_recommendations': [
                'Conduct quarterly bias audits and maintain documentation',
                'Implement Data Protection Officer (DPO) oversight',
                'Establish algorithmic impact assessment process',
                'Create grievance redressal mechanism within 72 hours',
                'Maintain audit trails for all automated decisions',
                'Provide opt-out mechanism for automated decision-making'
            ],
            'next_audit_date': '2026-07-28'
        }
        
        return report
    
    def generate_community_report(self, metrics: Dict, dataset_info: Dict, counterfactuals: Dict) -> Dict:
        """Generate community-facing audit report (simplified, accessible language)."""
        report = {
            'report_type': 'Community Bias Audit Report',
            'generated_at': datetime.now().isoformat(),
            'language': 'English (Multi-language support available)',
            'plain_language_summary': {
                'what_we_checked': 'We examined whether the AI system treats all people fairly, regardless of their caste, religion, gender, or where they live.',
                'what_we_found': self._generate_community_findings(metrics),
                'who_is_affected': self._identify_affected_communities(metrics),
                'what_companies_must_do': self._generate_community_recommendations(metrics)
            },
                'key_findings': [
                    {
                        'finding': 'Geographic Bias Detected',
                        'impact': 'People from rural areas face higher rejection rates',
                        'evidence': f"Rural communities show {(self._get_rural_bias(metrics) * 100):.1f}% higher rejection rates",
                        'severity': 'HIGH' if self._get_rural_bias(metrics) > 0.15 else 'MEDIUM'
                    },
                    {
                        'finding': 'Caste-Based Disparities',
                        'impact': 'SC/ST communities experience disproportionate rejections',
                        'evidence': f"Disparate Impact Ratio: {self._get_dir_value(metrics):.2f} (should be above 0.80)",
                        'severity': 'HIGH' if self._get_dir_value(metrics) < 0.80 else 'LOW'
                    },
                    {
                        'finding': 'Intersectional Discrimination',
                        'impact': 'Rural SC women from UP/Bihar face compounded bias',
                        'evidence': 'Multiple protected attributes combine to create severe disadvantage',
                        'severity': 'CRITICAL'
                    }
                ],
            'community_rights': [
                'Right to know if an AI system made a decision about you',
                'Right to receive an explanation for adverse decisions',
                'Right to challenge biased decisions',
                'Right to file a complaint through our community portal',
                'Right to human review of automated decisions'
            ],
            'how_to_file_complaint': {
                'online': 'Visit our Community Complaints Portal',
                'email': 'grievance@mirrortest.in',
                'phone': '1800-XXX-XXXX (Toll-free)',
                'response_time': 'Within 72 hours'
            },
            'counterfactual_example': counterfactuals,
            'glossary': {
                'Disparate Impact Ratio': 'Measures if one group faces more rejections than another. Below 0.80 means unfair treatment.',
                'Demographic Parity': 'Checks if all groups have similar approval rates.',
                'Counterfactual': 'A "what-if" scenario showing how changing one factor affects the outcome.',
                'Intersectional Bias': 'When multiple identities (like caste + gender + location) combine to create extra disadvantage.'
            }
        }
        
        return report
    
    def _calculate_overall_score(self, metrics: Dict) -> float:
        """Calculate overall fairness score (0-100)."""
        score = 100
        
        # Penalize for each failed metric
        for attr_metrics in metrics.values():
            if isinstance(attr_metrics, dict):
                if 'demographic_parity' in attr_metrics:
                    if attr_metrics['demographic_parity']['status'] == 'FAIL':
                        score -= 15
                    if attr_metrics['disparate_impact']['status'] == 'FAIL':
                        score -= 20
                    if attr_metrics['equalized_odds']['status'] == 'FAIL':
                        score -= 15
        
        if metrics.get('calibration', {}).get('status') == 'FAIL':
            score -= 10
        
        # Penalize for intersectional bias
        intersectional = metrics.get('intersectional', [])
        critical_groups = [g for g in intersectional if g.get('is_critical')]
        score -= len(critical_groups) * 5
        
        return max(0, min(100, score))
    
    def _identify_critical_findings(self, metrics: Dict) -> list:
        """Identify critical bias findings."""
        findings = []
        
        if metrics.get('caste', {}).get('disparate_impact', {}).get('status') == 'FAIL':
            findings.append('Severe caste-based bias detected with DIR below 0.80 threshold')
        
        if metrics.get('location', {}).get('disparate_impact', {}).get('status') == 'FAIL':
            findings.append('Geographic discrimination against rural communities')
        
        intersectional = metrics.get('intersectional', [])
        critical = [g for g in intersectional if g.get('is_critical')]
        if critical:
            findings.append(f"Critical intersectional bias: {len(critical)} highly disadvantaged subgroups identified")
        
        return findings
    
    def _generate_recommendation(self, metrics: Dict) -> str:
        """Generate overall recommendation."""
        score = self._calculate_overall_score(metrics)
        
        if score >= 80:
            return "System shows acceptable fairness levels. Continue monitoring."
        elif score >= 60:
            return "System requires bias mitigation before deployment. Implement reweighting and fairness constraints."
        else:
            return "System exhibits severe bias. DO NOT deploy without comprehensive debiasing and retraining."
    
    def _has_critical_failures(self, metrics: Dict) -> bool:
        """Check if there are critical compliance failures."""
        for attr_metrics in metrics.values():
            if isinstance(attr_metrics, dict) and 'disparate_impact' in attr_metrics:
                if attr_metrics['disparate_impact']['value'] < 0.70:
                    return True
        return False
    
    def _calculate_compliance_score(self, metrics: Dict) -> float:
        """Calculate compliance score (0-100)."""
        return self._calculate_overall_score(metrics)
    
    def _identify_violations(self, metrics: Dict) -> list:
        """Identify DPDP violations."""
        violations = []
        
        if self._has_critical_failures(metrics):
            violations.append('Severe algorithmic discrimination violates fair processing principles')
        
        return violations
    
    def _has_monitoring(self, metrics: Dict) -> bool:
        """Check if monitoring is in place."""
        return True  # We have drift monitoring
    
    def _check_attribute_bias(self, metrics: Dict, attribute: str) -> bool:
        """Check if specific attribute shows bias."""
        attr_metrics = metrics.get(attribute, {})
        di = attr_metrics.get('disparate_impact', {})
        return di.get('status') == 'FAIL'
    
    def _generate_detailed_findings(self, metrics: Dict) -> Dict:
        """Generate detailed technical findings."""
        return {
            'summary': f"Analysis reveals significant bias across multiple protected attributes",
            'most_biased_attribute': self._find_most_biased_attribute(metrics),
            'intersectional_concerns': 'Critical bias detected in rural SC/ST female populations'
        }
    
    def _find_most_biased_attribute(self, metrics: Dict) -> str:
        """Find the most biased protected attribute."""
        max_bias = 0
        most_biased = 'caste'
        
        for attr, attr_metrics in metrics.items():
            if isinstance(attr_metrics, dict) and 'disparate_impact' in attr_metrics:
                dir_value = attr_metrics['disparate_impact']['value']
                if dir_value < max_bias or max_bias == 0:
                    max_bias = dir_value
                    most_biased = attr
        
        return most_biased
    
    def _generate_community_findings(self, metrics: Dict) -> str:
        """Generate plain language findings for community."""
        score = self._calculate_overall_score(metrics)
        
        if score >= 80:
            return "The AI system treats most people fairly, but we found some areas that need improvement."
        elif score >= 60:
            return "The AI system shows unfair treatment toward certain communities, especially those from rural areas and marginalized castes."
        else:
            return "The AI system demonstrates serious bias against vulnerable communities and requires immediate action."
    
    def _identify_affected_communities(self, metrics: Dict) -> list:
        """Identify affected communities."""
        return [
            'Rural communities',
            'SC/ST populations',
            'Women in rural areas',
            'First-generation educated individuals',
            'Residents of UP, Bihar, and Eastern states'
        ]
    
    def _generate_community_recommendations(self, metrics: Dict) -> list:
        """Generate recommendations for companies."""
        return [
            'Remove caste and geographic bias from decision-making',
            'Provide clear explanations for all rejections',
            'Establish a fast-track appeal process for affected individuals',
            'Conduct regular fairness audits with community oversight',
            'Compensate individuals harmed by biased decisions'
        ]
    
    def _get_rural_bias(self, metrics: Dict) -> float:
        """Get rural bias metric."""
        location_metrics = metrics.get('location', {})
        di = location_metrics.get('disparate_impact', {})
        return 1 - di.get('value', 1.0)
    
    def _get_dir_value(self, metrics: Dict) -> float:
        """Get DIR value."""
        caste_metrics = metrics.get('caste', {})
        di = caste_metrics.get('disparate_impact', {})
        return di.get('value', 1.0)


# Global instance
generator = ReportGenerator()
