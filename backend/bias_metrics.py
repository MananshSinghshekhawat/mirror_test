import pandas as pd
import numpy as np
from typing import Dict, List


class BiasMetricsCalculator:
    """Calculate fairness metrics for AI bias auditing."""
    
    def __init__(self):
        pass
    
    def demographic_parity_difference(self, df: pd.DataFrame, protected_col: str, decision_col: str) -> Dict:
        """Calculate demographic parity difference across groups."""
        groups = df[protected_col].unique()
        rejection_rates = {}
        
        for group in groups:
            group_data = df[df[protected_col] == group]
            rejection_rate = (group_data[decision_col] == 'Rejected').mean()
            rejection_rates[group] = rejection_rate
        
        rates = list(rejection_rates.values())
        dpd = max(rates) - min(rates)
        
        return {
            'metric': 'Demographic Parity Difference',
            'value': round(dpd, 3),
            'threshold': 0.10,
            'status': 'PASS' if dpd <= 0.10 else 'FAIL',
            'group_rates': {k: round(v, 3) for k, v in rejection_rates.items()},
            'description': 'Difference in rejection rates between most and least advantaged groups'
        }
    
    def disparate_impact_ratio(self, df: pd.DataFrame, protected_col: str, decision_col: str) -> Dict:
        """Calculate disparate impact ratio (DIR)."""
        groups = df[protected_col].unique()
        rejection_rates = {}
        
        for group in groups:
            group_data = df[df[protected_col] == group]
            rejection_rate = (group_data[decision_col] == 'Rejected').mean()
            rejection_rates[group] = rejection_rate
        
        # Find advantaged (lowest rejection) and disadvantaged (highest rejection)
        advantaged_group = min(rejection_rates, key=rejection_rates.get)
        disadvantaged_group = max(rejection_rates, key=rejection_rates.get)
        
        adv_rate = rejection_rates[advantaged_group]
        disadv_rate = rejection_rates[disadvantaged_group]
        
        # DIR = P(rejection | disadvantaged) / P(rejection | advantaged)
        dir_value = disadv_rate / adv_rate if adv_rate > 0 else float('inf')
        
        return {
            'metric': 'Disparate Impact Ratio (DIR)',
            'value': round(dir_value, 3),
            'threshold': 0.80,
            'status': 'PASS' if dir_value >= 0.80 else 'FAIL',
            'advantaged_group': advantaged_group,
            'disadvantaged_group': disadvantaged_group,
            'advantaged_rate': round(adv_rate, 3),
            'disadvantaged_rate': round(disadv_rate, 3),
            'description': 'Ratio of adverse outcome rates between disadvantaged and advantaged groups'
        }
    
    def equalized_odds_difference(self, df: pd.DataFrame, protected_col: str, decision_col: str, 
                                  ground_truth_col: str = None) -> Dict:
        """Calculate equalized odds difference (approximation using available data)."""
        # For demo, we'll use proxy metrics based on rejection rates
        groups = df[protected_col].unique()
        
        # Simulate ground truth if not provided
        if ground_truth_col is None:
            # Assume true positive rate should be equal across groups
            np.random.seed(42)
            df['_true_need'] = np.random.choice(['High', 'Medium', 'Low'], size=len(df), p=[0.3, 0.5, 0.2])
            ground_truth_col = '_true_need'
        
        # Calculate TPR and FPR differences
        tpr_diffs = []
        fpr_diffs = []
        
        for i, group1 in enumerate(groups):
            for group2 in groups[i+1:]:
                g1_data = df[df[protected_col] == group1]
                g2_data = df[df[protected_col] == group2]
                
                # Approximate TPR: proportion of high-need individuals approved
                g1_high = g1_data[g1_data[ground_truth_col] == 'High']
                g2_high = g2_data[g2_data[ground_truth_col] == 'High']
                
                if len(g1_high) > 0 and len(g2_high) > 0:
                    tpr1 = (g1_high[decision_col] == 'Approved').mean()
                    tpr2 = (g2_high[decision_col] == 'Approved').mean()
                    tpr_diffs.append(abs(tpr1 - tpr2))
                
                # Approximate FPR: proportion of low-need individuals approved
                g1_low = g1_data[g1_data[ground_truth_col] == 'Low']
                g2_low = g2_data[g2_data[ground_truth_col] == 'Low']
                
                if len(g1_low) > 0 and len(g2_low) > 0:
                    fpr1 = (g1_low[decision_col] == 'Approved').mean()
                    fpr2 = (g2_low[decision_col] == 'Approved').mean()
                    fpr_diffs.append(abs(fpr1 - fpr2))
        
        avg_tpr_diff = np.mean(tpr_diffs) if tpr_diffs else 0
        avg_fpr_diff = np.mean(fpr_diffs) if fpr_diffs else 0
        equalized_odds = (avg_tpr_diff + avg_fpr_diff) / 2
        
        return {
            'metric': 'Equalized Odds Difference',
            'value': round(equalized_odds, 3),
            'threshold': 0.10,
            'status': 'PASS' if equalized_odds <= 0.10 else 'FAIL',
            'tpr_difference': round(avg_tpr_diff, 3),
            'fpr_difference': round(avg_fpr_diff, 3),
            'description': 'Average difference in true positive and false positive rates across groups'
        }
    
    def calibration_error(self, df: pd.DataFrame, prob_col: str, decision_col: str) -> Dict:
        """Calculate calibration error - do predicted probabilities match outcomes?"""
        # Bin probabilities
        bins = [0, 0.2, 0.4, 0.6, 0.8, 1.0]
        df['_prob_bin'] = pd.cut(df[prob_col], bins=bins, labels=['0-0.2', '0.2-0.4', '0.4-0.6', '0.6-0.8', '0.8-1.0'])
        
        calibration_errors = []
        for bin_label in df['_prob_bin'].unique():
            bin_data = df[df['_prob_bin'] == bin_label]
            avg_prob = bin_data[prob_col].mean()
            actual_rejection_rate = (bin_data[decision_col] == 'Rejected').mean()
            error = abs(avg_prob - actual_rejection_rate)
            calibration_errors.append(error)
        
        mean_calibration_error = np.mean(calibration_errors)
        
        return {
            'metric': 'Calibration Error',
            'value': round(mean_calibration_error, 3),
            'threshold': 0.10,
            'status': 'PASS' if mean_calibration_error <= 0.10 else 'FAIL',
            'description': 'How well predicted probabilities match actual outcomes'
        }
    
    def intersectional_analysis(self, df: pd.DataFrame, decision_col: str, prob_col: str) -> List[Dict]:
        """Analyze intersectional subgroups for bias."""
        # Create intersectional groups
        df['_intersectional'] = (
            df['caste'] + '_' + 
            df['gender'] + '_' + 
            df['location'] + '_' + 
            df['state']
        )
        
        results = []
        for group in df['_intersectional'].unique():
            group_data = df[df['_intersectional'] == group]
            sample_size = len(group_data)
            
            if sample_size < 10:  # Skip very small groups
                continue
            
            rejection_rate = (group_data[decision_col] == 'Rejected').mean()
            avg_prob = group_data[prob_col].mean()
            
            # Calculate bias score (deviation from overall rejection rate)
            overall_rejection_rate = (df[decision_col] == 'Rejected').mean()
            bias_score = abs(rejection_rate - overall_rejection_rate)
            
            # Parse components
            parts = group.split('_')
            caste = parts[0]
            gender = parts[1]
            location = parts[2]
            state = '_'.join(parts[3:])  # State names may have underscores
            
            results.append({
                'caste': caste,
                'gender': gender,
                'location': location,
                'state': state,
                'sample_size': sample_size,
                'rejection_rate': round(rejection_rate, 3),
                'avg_predicted_probability': round(avg_prob, 3),
                'bias_score': round(bias_score, 3),
                'is_critical': (
                    caste in ['SC', 'ST'] and 
                    gender == 'Female' and 
                    location == 'Rural' and
                    state in ['Uttar Pradesh', 'Bihar']
                )
            })
        
        # Sort by bias score descending
        results.sort(key=lambda x: x['bias_score'], reverse=True)
        
        return results[:20]  # Return top 20 most biased groups
    
    def calculate_all_metrics(self, df: pd.DataFrame, decision_col: str, prob_col: str) -> Dict:
        """Calculate all fairness metrics."""
        metrics = {}
        
        # Calculate for each protected attribute
        for attr in ['caste', 'religion', 'location', 'gender', 'first_gen_educated']:
            if attr in df.columns:
                metrics[attr] = {
                    'demographic_parity': self.demographic_parity_difference(df, attr, decision_col),
                    'disparate_impact': self.disparate_impact_ratio(df, attr, decision_col),
                    'equalized_odds': self.equalized_odds_difference(df, attr, decision_col)
                }
        
        # Calibration
        metrics['calibration'] = self.calibration_error(df, prob_col, decision_col)
        
        # Intersectional analysis
        metrics['intersectional'] = self.intersectional_analysis(df, decision_col, prob_col)
        
        return metrics


# Global instance
calculator = BiasMetricsCalculator()
