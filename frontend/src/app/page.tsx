'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { datasetAPI, scanAPI } from '@/lib/api';
import { Database, Activity, FileText, Shield, Users, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function Dashboard() {
  const router = useRouter();
  const [selectedDataset, setSelectedDataset] = useState<string>('');
  const [datasetId, setDatasetId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);

  const handleSelectDataset = async (type: string) => {
    setSelectedDataset(type);
    setLoading(true);
    
    try {
      const response = await datasetAPI.selectDataset(type);
      setDatasetId(response.data.dataset_id);
      localStorage.setItem('datasetId', response.data.dataset_id);
      alert(`Dataset loaded: ${response.data.metadata.num_records} records`);
    } catch (error) {
      alert('Error loading dataset');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRunScan = async () => {
    if (!datasetId) {
      alert('Please select a dataset first');
      return;
    }

    setScanning(true);
    
    try {
      await scanAPI.runScan(datasetId);
      alert('Bias scan completed! Navigate to Audit Results to view findings.');
      router.push('/audit');
    } catch (error) {
      alert('Error running scan');
      console.error(error);
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <div className="hero-gradient rounded-3xl p-8 md:p-12 text-white shadow-2xl animate-fade-in relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-10"
             style={{ background: 'radial-gradient(circle, #2dd4bf, transparent)', filter: 'blur(60px)' }} />
        <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full opacity-10"
             style={{ background: 'radial-gradient(circle, #a855f7, transparent)', filter: 'blur(50px)' }} />
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-amber-300" />
            <span className="text-sm font-semibold text-amber-200 tracking-wide uppercase">India&apos;s Premier Platform</span>
          </div>
          
          <h1 className="text-3xl md:text-5xl font-black mb-4 leading-tight tracking-tight">
            India-First AI Bias<br />
            <span className="bg-clip-text text-transparent" 
                  style={{ backgroundImage: 'linear-gradient(135deg, #c7d2fe, #2dd4bf)' }}>
              Auditing Platform
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-white/80 mb-8 max-w-2xl leading-relaxed">
            Comprehensive fairness auditing for ML systems with Indian context — caste, geography, religion, and more
          </p>
          
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'Protected Attributes', value: '7' },
              { label: 'Fairness Metrics', value: '5' },
              { label: 'DPDP 2023 Compliant', value: '✓' }
            ].map((stat, i) => (
              <div key={i} className={`stat-pill px-5 py-2.5 rounded-xl flex items-center gap-2.5 stagger-${i + 1} animate-slide-up`}>
                <span className="text-lg font-black text-white">{stat.value}</span>
                <span className="text-sm font-medium text-white/80">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Dataset Selection */}
      <div className="glass-card rounded-2xl p-6 md:p-8 animate-slide-up stagger-2">
        <div className="flex items-center gap-3 mb-8">
          <div className="feature-icon" style={{ background: 'linear-gradient(135deg, #eef2ff, #e0e7ff)' }}>
            <Database className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Step 1: Select Dataset</h2>
            <p className="text-sm text-slate-500 mt-0.5">Choose a dataset to analyze for bias patterns</p>
          </div>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          <button
            onClick={() => handleSelectDataset('healthcare')}
            disabled={loading}
            className={`dataset-card text-left ${selectedDataset === 'healthcare' ? 'selected' : ''}`}
          >
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-xl font-bold text-slate-900">Healthcare Dataset</h3>
              {selectedDataset === 'healthcare' && (
                <CheckCircle2 className="w-6 h-6 text-primary-600 animate-scale-in" />
              )}
            </div>
            <p className="text-slate-500 text-sm mb-4 leading-relaxed">
              Synthetic healthcare access data with 10,000 patient records
            </p>
            <ul className="space-y-1.5">
              {[
                'Treatment approval/rejection decisions',
                'Rural/urban hospital access disparities',
                'Caste and geography bias patterns'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-xs text-slate-500">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary-400" />
                  {item}
                </li>
              ))}
            </ul>
          </button>

          <button
            onClick={() => handleSelectDataset('loan')}
            disabled={loading}
            className={`dataset-card text-left ${selectedDataset === 'loan' ? 'selected' : ''}`}
          >
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-xl font-bold text-slate-900">Loan Dataset</h3>
              {selectedDataset === 'loan' && (
                <CheckCircle2 className="w-6 h-6 text-primary-600 animate-scale-in" />
              )}
            </div>
            <p className="text-slate-500 text-sm mb-4 leading-relaxed">
              Synthetic loan application data with 10,000 applicant records
            </p>
            <ul className="space-y-1.5">
              {[
                'Loan approval/rejection decisions',
                'Credit score and employment factors',
                'Caste, state, and education bias'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-xs text-slate-500">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary-400" />
                  {item}
                </li>
              ))}
            </ul>
          </button>
        </div>

        {loading && (
          <div className="mt-6 text-center animate-fade-in">
            <div className="inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-primary-50 text-primary-700">
              <div className="w-5 h-5 border-2 border-primary-300 border-t-primary-600 rounded-full animate-spin" />
              <span className="text-sm font-semibold">Loading dataset...</span>
            </div>
          </div>
        )}
      </div>

      {/* Run Bias Scan */}
      {datasetId && (
        <div className="glass-card rounded-2xl p-6 md:p-8 animate-slide-up">
          <div className="flex items-center gap-3 mb-6">
            <div className="feature-icon" style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)' }}>
              <Activity className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Step 2: Run Bias Scan</h2>
              <p className="text-sm text-slate-500 mt-0.5">Analyze fairness metrics across all protected attributes</p>
            </div>
          </div>
          
          <button
            onClick={handleRunScan}
            disabled={scanning}
            className="btn-primary w-full text-center flex items-center justify-center gap-3"
          >
            {scanning ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Running Comprehensive Bias Scan...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Run Comprehensive Bias Scan
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>

          {scanning && (
            <div className="mt-6 text-center animate-fade-in">
              <div className="inline-flex flex-col items-center gap-3 p-6 rounded-xl bg-primary-50/50">
                <div className="w-10 h-10 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
                <p className="text-sm text-slate-600 font-medium">
                  Analyzing fairness metrics across all protected attributes...
                </p>
                <div className="flex gap-1">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" 
                         style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Feature Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {[
          {
            icon: FileText,
            title: 'Generate Reports',
            description: 'Technical, compliance, and community audit reports with AI-powered insights',
            color: '#4f46e5',
            bg: 'linear-gradient(135deg, #eef2ff, #e0e7ff)',
            link: '/reports',
            linkText: 'View Reports',
          },
          {
            icon: Shield,
            title: 'Public Scorecard',
            description: 'Transparent fairness scoring and certification with shareable badges',
            color: '#0d9488',
            bg: 'linear-gradient(135deg, #f0fdfa, #ccfbf1)',
            link: '/scorecard',
            linkText: 'View Scorecard',
          },
          {
            icon: Users,
            title: 'Community Portal',
            description: 'File complaints and track grievance resolution with full transparency',
            color: '#dc2626',
            bg: 'linear-gradient(135deg, #fef2f2, #fecaca)',
            link: '/complaints',
            linkText: 'File Complaint',
          },
        ].map((feature, i) => (
          <div key={i} className={`feature-card animate-slide-up stagger-${i + 1}`}>
            <div className="feature-icon" style={{ background: feature.bg }}>
              <feature.icon className="w-6 h-6" style={{ color: feature.color }} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3>
            <p className="text-sm text-slate-500 mb-5 leading-relaxed">
              {feature.description}
            </p>
            <button
              onClick={() => router.push(feature.link)}
              className="group flex items-center gap-2 text-sm font-bold transition-colors"
              style={{ color: feature.color }}
            >
              {feature.linkText}
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        ))}
      </div>

      {/* Indian-Specific Protected Attributes */}
      <div className="glass-card rounded-2xl p-6 md:p-8 animate-slide-up stagger-4 relative overflow-hidden">
        <div className="dot-pattern absolute inset-0 opacity-50 pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                 style={{ background: 'linear-gradient(135deg, #fff7ed, #fed7aa)' }}>
              <span className="text-lg">🇮🇳</span>
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
              Indian-Specific Protected Attributes
            </h3>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              'Caste (SC/ST/OBC/General)',
              'Religion',
              'State & Language',
              'Urban/Rural/Semi-Urban',
              'Gender',
              'First-Gen Educated',
              'Intersectional Analysis',
              'DPDP Act 2023 Compliance'
            ].map((attr, idx) => (
              <div key={idx} className={`attr-chip animate-scale-in stagger-${Math.min(idx + 1, 5)}`}>
                {attr}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
