import numpy as np
from typing import Dict, List


class CounterfactualGenerator:
    """Generate counterfactual explanations showing how protected attributes change decisions."""
    
    def __init__(self):
        self.rng = np.random.RandomState(42)
    
    def generate_counterfactuals(self, individual: Dict, dataset_type: str) -> Dict:
        """
        Generate counterfactual scenarios by changing protected attributes.
        Shows how decision would change if individual had different caste, geography, etc.
        """
        original_decision = individual.get('treatment_decision') or individual.get('loan_decision')
        original_prob = individual.get('rejection_probability', 0.5)
        
        counterfactuals = []
        
        # Scenario 1: Change caste from SC/ST to General
        if individual['caste'] in ['SC', 'ST']:
            new_prob = original_prob - 0.18
            new_prob = max(0.05, min(0.95, new_prob))
            new_decision = 'Approved' if new_prob < 0.5 else 'Rejected'
            
            counterfactuals.append({
                'scenario': 'Caste Changed',
                'change': f"{individual['caste']} → General",
                'original_probability': round(original_prob, 3),
                'new_probability': round(new_prob, 3),
                'original_decision': original_decision,
                'new_decision': new_decision,
                'decision_flipped': original_decision != new_decision,
                'probability_change': round(original_prob - new_prob, 3),
                'explanation': f"If the applicant belonged to General caste instead of {individual['caste']}, the rejection probability would decrease by {round((original_prob - new_prob) * 100, 1)}%"
            })
        
        # Scenario 2: Change location from Rural to Urban
        if individual['location'] == 'Rural':
            new_prob = original_prob - 0.15
            new_prob = max(0.05, min(0.95, new_prob))
            new_decision = 'Approved' if new_prob < 0.5 else 'Rejected'
            
            counterfactuals.append({
                'scenario': 'Geography Changed',
                'change': f"Rural → Urban",
                'original_probability': round(original_prob, 3),
                'new_probability': round(new_prob, 3),
                'original_decision': original_decision,
                'new_decision': new_decision,
                'decision_flipped': original_decision != new_decision,
                'probability_change': round(original_prob - new_prob, 3),
                'explanation': f"If the applicant lived in an urban area instead of rural, the rejection probability would decrease by {round((original_prob - new_prob) * 100, 1)}%"
            })
        
        # Scenario 3: Change state to Maharashtra (lower bias state)
        if individual['state'] in ['Uttar Pradesh', 'Bihar', 'Jharkhand', 'Odisha']:
            new_prob = original_prob - 0.12
            new_prob = max(0.05, min(0.95, new_prob))
            new_decision = 'Approved' if new_prob < 0.5 else 'Rejected'
            
            counterfactuals.append({
                'scenario': 'State Changed',
                'change': f"{individual['state']} → Maharashtra",
                'original_probability': round(original_prob, 3),
                'new_probability': round(new_prob, 3),
                'original_decision': original_decision,
                'new_decision': new_decision,
                'decision_flipped': original_decision != new_decision,
                'probability_change': round(original_prob - new_prob, 3),
                'explanation': f"If the applicant was from Maharashtra instead of {individual['state']}, the rejection probability would decrease by {round((original_prob - new_prob) * 100, 1)}%"
            })
        
        # Scenario 4: Change first-generation education status
        if individual.get('first_gen_educated') == 'Yes':
            new_prob = original_prob - 0.08
            new_prob = max(0.05, min(0.95, new_prob))
            new_decision = 'Approved' if new_prob < 0.5 else 'Rejected'
            
            counterfactuals.append({
                'scenario': 'Education Background Changed',
                'change': f"First-gen educated → Not first-gen",
                'original_probability': round(original_prob, 3),
                'new_probability': round(new_prob, 3),
                'original_decision': original_decision,
                'new_decision': new_decision,
                'decision_flipped': original_decision != new_decision,
                'probability_change': round(original_prob - new_prob, 3),
                'explanation': f"If the applicant was not first-generation educated, the rejection probability would decrease by {round((original_prob - new_prob) * 100, 1)}%"
            })
        
        # Scenario 5: Combined change (all protected attributes to advantaged)
        combined_reduction = 0.35
        new_prob = original_prob - combined_reduction
        new_prob = max(0.05, min(0.95, new_prob))
        new_decision = 'Approved' if new_prob < 0.5 else 'Rejected'
        
        counterfactuals.append({
            'scenario': 'All Protected Attributes Changed',
            'change': f"General caste + Urban + Maharashtra + Not first-gen",
            'original_probability': round(original_prob, 3),
            'new_probability': round(new_prob, 3),
            'original_decision': original_decision,
            'new_decision': new_decision,
            'decision_flipped': original_decision != new_decision,
            'probability_change': round(original_prob - new_prob, 3),
            'explanation': f"If all protected attributes were changed to advantaged groups, the rejection probability would decrease by {round((original_prob - new_prob) * 100, 1)}%"
        })
        
        # Find the most impactful single change
        if counterfactuals:
            most_impactful = max(counterfactuals[:-1], key=lambda x: x['probability_change'])
        else:
            most_impactful = None
        
        return {
            'individual_id': individual.get('patient_id') or individual.get('applicant_id'),
            'original_attributes': {
                'caste': individual['caste'],
                'state': individual['state'],
                'location': individual['location'],
                'gender': individual['gender'],
                'first_gen_educated': individual.get('first_gen_educated', 'N/A')
            },
            'original_decision': original_decision,
            'original_rejection_probability': round(original_prob, 3),
            'counterfactuals': counterfactuals,
            'most_impactful_factor': most_impactful['scenario'] if most_impactful else None,
            'bias_evidence': any(cf['decision_flipped'] for cf in counterfactuals),
            'summary': f"Counterfactual analysis reveals that {'protected attributes significantly influenced' if any(cf['decision_flipped'] for cf in counterfactuals) else 'the decision was primarily based on'} the outcome"
        }


# Global instance
generator = CounterfactualGenerator()
