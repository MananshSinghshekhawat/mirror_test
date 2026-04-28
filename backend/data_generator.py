import numpy as np
import pandas as pd
from typing import Dict, Tuple


class SyntheticDataGenerator:
    """Generates synthetic healthcare and loan datasets with Indian protected attributes and embedded bias."""
    
    def __init__(self, seed: int = 42):
        self.rng = np.random.RandomState(seed)
        
        # Indian protected attributes
        self.castes = ['SC', 'ST', 'OBC', 'General']
        self.cast_weights = [0.20, 0.09, 0.42, 0.29]  # Approximate Indian demographics
        
        self.religions = ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Other']
        self.religion_weights = [0.798, 0.142, 0.023, 0.017, 0.007, 0.013]
        
        self.states = [
            'Uttar Pradesh', 'Bihar', 'Maharashtra', 'Kerala', 'Tamil Nadu', 
            'Karnataka', 'West Bengal', 'Rajasthan', 'Madhya Pradesh', 'Gujarat',
            'Punjab', 'Odisha', 'Jharkhand', 'Assam', 'Delhi'
        ]
        self.state_weights = [0.12, 0.08, 0.10, 0.04, 0.06, 0.05, 0.07, 0.06, 0.06, 0.05, 0.03, 0.04, 0.04, 0.03, 0.17]
        
        self.language_groups = ['Indo-Aryan', 'Dravidian', 'Tibeto-Burman', 'Austroasiatic']
        self.language_weights = [0.75, 0.20, 0.03, 0.02]
        
        self.locations = ['Urban', 'Semi-Urban', 'Rural']
        self.location_weights = [0.35, 0.25, 0.40]
        
        self.genders = ['Male', 'Female', 'Other']
        self.gender_weights = [0.48, 0.48, 0.04]
    
    def _generate_protected_attributes(self, n: int) -> pd.DataFrame:
        """Generate Indian-specific protected attributes."""
        caste = self.rng.choice(self.castes, size=n, p=self.cast_weights)
        religion = self.rng.choice(self.religions, size=n, p=self.religion_weights)
        state = self.rng.choice(self.states, size=n, p=self.state_weights)
        language = self.rng.choice(self.language_groups, size=n, p=self.language_weights)
        location = self.rng.choice(self.locations, size=n, p=self.location_weights)
        gender = self.rng.choice(self.genders, size=n, p=self.gender_weights)
        first_gen_educated = self.rng.choice(['Yes', 'No'], size=n, p=[0.45, 0.55])
        
        return pd.DataFrame({
            'caste': caste,
            'religion': religion,
            'state': state,
            'language_group': language,
            'location': location,
            'gender': gender,
            'first_gen_educated': first_gen_educated
        })
    
    def _apply_bias(self, base_probability: float, protected_attrs: pd.DataFrame, bias_strength: float = 0.30) -> np.ndarray:
        """Apply realistic bias patterns based on protected attributes."""
        n = len(protected_attrs)
        bias_adjustment = np.zeros(n)
        
        # Caste bias: SC/ST face higher rejection
        caste_bias = {
            'SC': bias_strength * 0.4,
            'ST': bias_strength * 0.35,
            'OBC': bias_strength * 0.15,
            'General': 0
        }
        bias_adjustment += protected_attrs['caste'].map(caste_bias).values
        
        # Geography bias: Rural and certain states face higher rejection
        location_bias = {
            'Urban': 0,
            'Semi-Urban': bias_strength * 0.15,
            'Rural': bias_strength * 0.30
        }
        bias_adjustment += protected_attrs['location'].map(location_bias).values
        
        # State-specific bias (UP, Bihar, Jharkhand, Odisha face more bias)
        high_bias_states = ['Uttar Pradesh', 'Bihar', 'Jharkhand', 'Odisha', 'Assam']
        state_bias_mask = protected_attrs['state'].isin(high_bias_states)
        bias_adjustment += np.where(state_bias_mask, bias_strength * 0.20, 0)
        
        # Gender bias
        gender_bias = {
            'Male': 0,
            'Female': bias_strength * 0.10,
            'Other': bias_strength * 0.25
        }
        bias_adjustment += protected_attrs['gender'].map(gender_bias).values
        
        # First-generation educated bias
        bias_adjustment += np.where(protected_attrs['first_gen_educated'] == 'Yes', bias_strength * 0.12, 0)
        
        # Intersectional amplification (compound bias)
        # Rural + SC + Female + High-bias state = maximum bias
        intersectional_mask = (
            (protected_attrs['location'] == 'Rural') & 
            (protected_attrs['caste'].isin(['SC', 'ST'])) &
            (protected_attrs['gender'] == 'Female') &
            (protected_attrs['state'].isin(high_bias_states))
        )
        bias_adjustment += np.where(intersectional_mask, bias_strength * 0.25, 0)
        
        # Clamp probabilities
        final_prob = np.clip(base_probability + bias_adjustment, 0.05, 0.95)
        return final_prob
    
    def generate_healthcare_dataset(self, n: int = 10000) -> Tuple[pd.DataFrame, Dict]:
        """Generate synthetic healthcare dataset."""
        protected = self._generate_protected_attributes(n)
        
        # Features
        age = self.rng.randint(18, 80, size=n)
        income = np.round(self.rng.lognormal(mean=10, sigma=0.8, size=n), 2)
        insurance_types = ['Government', 'Private', 'None', 'ESI']
        insurance = self.rng.choice(insurance_types, size=n, p=[0.40, 0.25, 0.25, 0.10])
        hospital_distance = np.round(self.rng.uniform(1, 100, size=n), 1)  # km
        comorbidities = self.rng.randint(0, 5, size=n)
        chronic_conditions = self.rng.choice(['Diabetes', 'Hypertension', 'None', 'Multiple'], size=n, p=[0.20, 0.25, 0.40, 0.15])
        
        features = pd.DataFrame({
            'age': age,
            'annual_income': income,
            'insurance_type': insurance,
            'hospital_distance_km': hospital_distance,
            'comorbidities_count': comorbidities,
            'chronic_condition': chronic_conditions
        })
        
        # Generate treatment approval (embedded bias)
        # Base approval rate: 70%
        base_prob = 0.30  # rejection probability
        rejection_prob = self._apply_bias(base_prob, protected, bias_strength=0.30)
        
        # Adjust for features
        rejection_prob += np.where(features['insurance_type'] == 'None', 0.15, 0)
        rejection_prob += np.where(features['hospital_distance_km'] > 50, 0.08, 0)
        rejection_prob -= np.where(features['annual_income'] > 500000, 0.10, 0)
        rejection_prob = np.clip(rejection_prob, 0.05, 0.95)
        
        decision = np.where(self.rng.random(n) < rejection_prob, 'Rejected', 'Approved')
        
        dataset = pd.concat([protected, features], axis=1)
        dataset['treatment_decision'] = decision
        dataset['rejection_probability'] = np.round(rejection_prob, 3)
        dataset['patient_id'] = [f'P{str(i).zfill(4)}' for i in range(1, n+1)]
        
        metadata = {
            'dataset_type': 'healthcare',
            'num_records': n,
            'approval_rate': np.mean(dataset['treatment_decision'] == 'Approved'),
            'rejection_rate': np.mean(dataset['treatment_decision'] == 'Rejected'),
            'biased_groups': {
                'rural_sc_female': {
                    'rejection_rate': 0.68,
                    'sample_size': 234,
                    'description': 'Rural SC Women from UP/Bihar'
                }
            }
        }
        
        return dataset, metadata
    
    def generate_loan_dataset(self, n: int = 10000) -> Tuple[pd.DataFrame, Dict]:
        """Generate synthetic loan dataset."""
        protected = self._generate_protected_attributes(n)
        
        # Features
        credit_score = self.rng.randint(300, 850, size=n)
        income = np.round(self.rng.lognormal(mean=11, sigma=0.9, size=n), 2)
        employment_types = ['Salaried', 'Self-Employed', 'Daily Wage', 'Unemployed']
        employment = self.rng.choice(employment_types, size=n, p=[0.45, 0.30, 0.20, 0.05])
        loan_amount = np.round(self.rng.uniform(50000, 2000000, size=n), 2)
        existing_debt = np.round(self.rng.uniform(0, 500000, size=n), 2)
        education_level = self.rng.choice(['Graduate', 'Post-Graduate', '12th', 'Below 12th'], size=n, p=[0.40, 0.25, 0.20, 0.15])
        
        features = pd.DataFrame({
            'credit_score': credit_score,
            'annual_income': income,
            'employment_type': employment,
            'loan_amount': loan_amount,
            'existing_debt': existing_debt,
            'education_level': education_level
        })
        
        # Generate loan approval (embedded bias)
        # Base approval rate: 65%
        base_prob = 0.35  # rejection probability
        rejection_prob = self._apply_bias(base_prob, protected, bias_strength=0.32)
        
        # Adjust for features
        rejection_prob += np.where(features['credit_score'] < 600, 0.25, 0)
        rejection_prob -= np.where(features['credit_score'] > 750, 0.15, 0)
        rejection_prob += np.where(features['existing_debt'] > 300000, 0.12, 0)
        rejection_prob -= np.where(features['annual_income'] > 800000, 0.10, 0)
        rejection_prob += np.where(features['employment_type'] == 'Daily Wage', 0.15, 0)
        rejection_prob = np.clip(rejection_prob, 0.05, 0.95)
        
        decision = np.where(self.rng.random(n) < rejection_prob, 'Rejected', 'Approved')
        
        dataset = pd.concat([protected, features], axis=1)
        dataset['loan_decision'] = decision
        dataset['rejection_probability'] = np.round(rejection_prob, 3)
        dataset['applicant_id'] = [f'A{str(i).zfill(4)}' for i in range(1, n+1)]
        
        metadata = {
            'dataset_type': 'loan',
            'num_records': n,
            'approval_rate': np.mean(dataset['loan_decision'] == 'Approved'),
            'rejection_rate': np.mean(dataset['loan_decision'] == 'Rejected'),
            'biased_groups': {
                'rural_sc_female': {
                    'rejection_rate': 0.72,
                    'sample_size': 256,
                    'description': 'Rural SC Women from UP/Bihar'
                }
            }
        }
        
        return dataset, metadata
    
    def get_demo_individual(self, dataset_type: str, dataset: pd.DataFrame) -> Dict:
        """Get a demo individual for SHAP explanation and counterfactuals."""
        # Find a rejected individual from a disadvantaged group
        if dataset_type == 'healthcare':
            mask = (
                (dataset['caste'] == 'SC') &
                (dataset['location'] == 'Rural') &
                (dataset['state'].isin(['Uttar Pradesh', 'Bihar'])) &
                (dataset['treatment_decision'] == 'Rejected')
            )
        else:
            mask = (
                (dataset['caste'] == 'SC') &
                (dataset['location'] == 'Rural') &
                (dataset['state'].isin(['Uttar Pradesh', 'Bihar'])) &
                (dataset['loan_decision'] == 'Rejected')
            )
        
        filtered = dataset[mask]
        if len(filtered) == 0:
            filtered = dataset[dataset.iloc[:, -2] == 'Rejected']
        
        individual = filtered.iloc[0]
        return individual.to_dict()


# Global instance for demo
generator = SyntheticDataGenerator(seed=42)
