import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const datasetAPI = {
  selectDataset: (datasetType: string) => 
    api.post('/api/datasets/select', { dataset_type: datasetType }),
  
  previewDataset: (datasetId: string) => 
    api.get(`/api/datasets/${datasetId}/preview`),
};

export const scanAPI = {
  runScan: (datasetId: string) => 
    api.post(`/api/scan/${datasetId}`),
  
  getResults: (datasetId: string) => 
    api.get(`/api/scan/${datasetId}/results`),
  
  getHeatmap: (datasetId: string) => 
    api.get(`/api/scan/${datasetId}/heatmap`),
  
  getSHAP: (datasetId: string, individualId: string) => 
    api.get(`/api/scan/${datasetId}/shap/${individualId}`),
  
  getCounterfactuals: (datasetId: string, individualId: string) => 
    api.get(`/api/scan/${datasetId}/counterfactuals/${individualId}`),
  
  getDrift: (datasetId: string) => 
    api.get(`/api/scan/${datasetId}/drift`),
};

export const mitigationAPI = {
  runMitigation: (datasetId: string) => 
    api.post(`/api/mitigate/${datasetId}`),
  
  getComparison: (datasetId: string) => 
    api.get(`/api/mitigate/${datasetId}/compare`),
};

export const reportAPI = {
  generateReports: (datasetId: string) => 
    api.post(`/api/reports/${datasetId}/generate`),
};

export const complaintAPI = {
  submitComplaint: (complaint: any) => 
    api.post('/api/complaints/submit', complaint),
};

export const scorecardAPI = {
  getScorecard: (datasetId: string) => 
    api.get(`/api/scorecard/${datasetId}`),
};

export default api;
