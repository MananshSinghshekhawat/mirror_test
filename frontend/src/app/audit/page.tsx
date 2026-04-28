'use client';

import { useState, useEffect } from 'react';
import { scanAPI, mitigationAPI } from '@/lib/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AlertTriangle, CheckCircle, XCircle, ArrowRight, Sparkles, TrendingUp, BarChart3, Eye } from 'lucide-react';

export default function AuditResults() {
  const [metrics, setMetrics] = useState<any>(null);
  const [heatmap, setHeatmap] = useState<any[]>([]);
  const [shap, setShap] = useState<any>(null);
  const [counterfactuals, setCounterfactuals] = useState<any>(null);
  const [drift, setDrift] = useState<any[]>([]);
  const [mitigation, setMitigation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mitigating, setMitigating] = useState(false);

  // Demo dataset ID - in real app, this would come from state/routing
  const datasetId = typeof window !== 'undefined' ? localStorage.getItem('datasetId') || '' : '';

  useEffect(() => {
    loadAuditData();
  }, []);

  const loadAuditData = async () => {
    if (!datasetId) {
      setLoading(false);
      return;
    }

    try {
      const [metricsRes, heatmapRes, driftRes] = await Promise.all([
        scanAPI.getResults(datasetId),
        scanAPI.getHeatmap(datasetId),
        scanAPI.getDrift(datasetId),
      ]);

      setMetrics(metricsRes.data);
      setHeatmap(heatmapRes.data.subgroups || []);
      setDrift(driftRes.data.drift_data || []);

      // Load SHAP and counterfactuals for demo individual
      const individualId = 'P0001';
      const [shapRes, cfRes] = await Promise.all([
        scanAPI.getSHAP(datasetId, individualId),
        scanAPI.getCounterfactuals(datasetId, individualId),
      ]);

      setShap(shapRes.data);
      setCounterfactuals(cfRes.data);
    } catch (error) {
      console.error('Error loading audit data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMitigation = async () => {
    if (!datasetId) return;
    
    setMitigating(true);
    try {
      await mitigationAPI.runMitigation(datasetId);
      const comparison = await mitigationAPI.getComparison(datasetId);
      setMitigation(comparison.data);
      alert('Mitigation completed! View comparison below.');
    } catch (error) {
      alert('Error running mitigation');
      console.error(error);
    } finally {
      setMitigating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center animate-fade-in">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto" />
          <p className="mt-6 text-lg text-slate-500 font-medium">Loading audit results...</p>
        </div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="glass-card rounded-3xl p-12 max-w-lg mx-auto">
          <div className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center"
               style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)' }}>
            <AlertTriangle className="w-10 h-10 text-amber-600" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 mb-3">No Audit Data Available</h2>
          <p className="text-slate-500 mb-8">Please run a bias scan from the dashboard first.</p>
          <a href="/" className="btn-primary inline-flex items-center gap-2">
            Go to Dashboard
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="hero-gradient rounded-3xl p-8 md:p-10 text-white shadow-2xl animate-fade-in">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="w-5 h-5 text-primary-200" />
            <span className="text-sm font-semibold text-primary-200 tracking-wide uppercase">Analysis Complete</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">Bias Audit Results</h1>
          <p className="text-white/70 text-lg">Comprehensive fairness analysis across all protected attributes</p>
        </div>
      </div>

      {/* Fairness Metrics */}
      <div className="glass-card rounded-2xl p-6 md:p-8 animate-slide-up stagger-1">
        <h2 className="text-2xl font-extrabold text-slate-900 mb-6 tracking-tight">Key Fairness Metrics</h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {['caste', 'location', 'gender', 'first_gen_educated'].map((attr, idx) => {
            if (!metrics[attr]) return null;
            const di = metrics[attr].disparate_impact;
            const passed = di.status === 'PASS';
            
            return (
              <div key={attr} className={`rounded-2xl p-5 border-2 transition-all duration-300 hover:shadow-lg animate-scale-in stagger-${idx + 1} ${
                passed 
                  ? 'border-emerald-200 bg-gradient-to-br from-emerald-50 to-green-50' 
                  : 'border-red-200 bg-gradient-to-br from-red-50 to-rose-50'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-900 capitalize text-sm">{attr.replace(/_/g, ' ')}</h3>
                  {passed ? (
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-emerald-600" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                      <XCircle className="w-5 h-5 text-red-600" />
                    </div>
                  )}
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-slate-500 font-medium mb-1">Disparate Impact Ratio</p>
                    <p className={`text-3xl font-black ${passed ? 'text-emerald-700' : 'text-red-700'}`}>
                      {di.value.toFixed(3)}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Threshold: ≥ 0.80</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-xs text-slate-500 font-medium mb-1">Demographic Parity</p>
                    <p className="text-lg font-bold text-slate-700">
                      {metrics[attr].demographic_parity.value.toFixed(3)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Intersectional Heatmap */}
      <div className="glass-card rounded-2xl p-6 md:p-8 animate-slide-up stagger-2">
        <h2 className="text-2xl font-extrabold text-slate-900 mb-2 tracking-tight">Intersectional Bias Heatmap</h2>
        <p className="text-slate-500 text-sm mb-6">
          Top 20 most biased intersectional subgroups — critical groups highlighted
        </p>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-slate-50 to-slate-100">
                <th className="px-4 py-3.5 text-left font-bold text-slate-700 text-xs uppercase tracking-wider">Caste</th>
                <th className="px-4 py-3.5 text-left font-bold text-slate-700 text-xs uppercase tracking-wider">Gender</th>
                <th className="px-4 py-3.5 text-left font-bold text-slate-700 text-xs uppercase tracking-wider">Location</th>
                <th className="px-4 py-3.5 text-left font-bold text-slate-700 text-xs uppercase tracking-wider">State</th>
                <th className="px-4 py-3.5 text-right font-bold text-slate-700 text-xs uppercase tracking-wider">Samples</th>
                <th className="px-4 py-3.5 text-right font-bold text-slate-700 text-xs uppercase tracking-wider">Rejection</th>
                <th className="px-4 py-3.5 text-right font-bold text-slate-700 text-xs uppercase tracking-wider">Bias Score</th>
                <th className="px-4 py-3.5 text-center font-bold text-slate-700 text-xs uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody>
              {heatmap.slice(0, 10).map((group, idx) => (
                <tr key={idx} className={`border-t border-slate-100 transition-colors hover:bg-slate-50 ${group.is_critical ? 'bg-red-50/60' : ''}`}>
                  <td className="px-4 py-3 font-semibold text-slate-800">{group.caste}</td>
                  <td className="px-4 py-3 text-slate-600">{group.gender}</td>
                  <td className="px-4 py-3 text-slate-600">{group.location}</td>
                  <td className="px-4 py-3 text-slate-600">{group.state}</td>
                  <td className="px-4 py-3 text-right text-slate-600">{group.sample_size}</td>
                  <td className="px-4 py-3 text-right font-bold text-slate-800">
                    {(group.rejection_rate * 100).toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-bold ${
                      group.bias_score > 0.2 ? 'bg-red-100 text-red-700' :
                      group.bias_score > 0.1 ? 'bg-amber-100 text-amber-700' :
                      'bg-emerald-100 text-emerald-700'
                    }`}>
                      {group.bias_score.toFixed(3)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {group.is_critical ? (
                      <span className="inline-flex px-3 py-1 rounded-lg text-xs font-black text-white shadow-sm"
                            style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)' }}>
                        CRITICAL
                      </span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {heatmap.some(g => g.is_critical) && (
          <div className="mt-6 p-5 bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 rounded-xl animate-fade-in">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h4 className="font-bold text-red-900 mb-1">Critical Intersectional Bias Detected</h4>
                <p className="text-sm text-red-700 leading-relaxed">
                  Rural SC women from UP/Bihar face compounded discrimination across multiple protected attributes, 
                  resulting in rejection rates {((heatmap.find(g => g.is_critical)?.rejection_rate || 0.68) * 100).toFixed(0)}% 
                  compared to the overall average.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SHAP Explanation */}
      {shap && (
        <div className="glass-card rounded-2xl p-6 md:p-8 animate-slide-up stagger-3">
          <div className="flex items-center gap-3 mb-6">
            <div className="feature-icon" style={{ background: 'linear-gradient(135deg, #eef2ff, #e0e7ff)' }}>
              <Eye className="w-6 h-6 text-primary-600" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Individual Explanation (SHAP-style)</h2>
          </div>
          
          <div className="bg-gradient-to-r from-primary-50 to-indigo-50 p-4 rounded-xl mb-6 border border-primary-100">
            <p className="text-sm text-primary-900 font-medium">
              <strong>Individual:</strong> {shap.individual_id} &nbsp;|&nbsp; 
              <strong>Decision:</strong> {shap.decision} &nbsp;|&nbsp; 
              <strong>Rejection Probability:</strong> {(shap.rejection_probability * 100).toFixed(1)}%
            </p>
          </div>

          <div className="space-y-3">
            {shap.feature_contributions.map((feat: any, idx: number) => (
              <div key={idx} className="flex items-center gap-4 group">
                <div className="w-40 text-sm font-semibold text-slate-700 truncate">{feat.feature}</div>
                <div className="flex-1 bg-slate-100 rounded-full h-7 relative overflow-hidden">
                  <div
                    className={`absolute h-full rounded-full transition-all duration-500 ${
                      feat.direction === 'negative' ? 'bg-gradient-to-r from-red-400 to-red-500' : 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                    }`}
                    style={{
                      width: `${Math.abs(feat.contribution) * 100}%`,
                      left: feat.direction === 'negative' ? 'auto' : '50%',
                      right: feat.direction === 'negative' ? '50%' : 'auto',
                    }}
                  />
                </div>
                <div className={`w-20 text-right text-sm font-bold ${
                  feat.direction === 'negative' ? 'text-red-600' : 'text-emerald-600'
                }`}>
                  {feat.direction === 'negative' ? '+' : '-'}{(feat.contribution * 100).toFixed(1)}%
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <p className="text-sm text-amber-900 leading-relaxed">{shap.explanation_text}</p>
          </div>
        </div>
      )}

      {/* Counterfactuals */}
      {counterfactuals && (
        <div className="glass-card rounded-2xl p-6 md:p-8 animate-slide-up stagger-4">
          <h2 className="text-2xl font-extrabold text-slate-900 mb-2 tracking-tight">Counterfactual Analysis</h2>
          <p className="text-slate-500 mb-6">{counterfactuals.summary}</p>

          <div className="grid gap-4">
            {counterfactuals.counterfactuals.map((cf: any, idx: number) => (
              <div key={idx} className={`p-5 rounded-xl border-2 transition-all hover:shadow-md ${
                cf.decision_flipped 
                  ? 'border-red-200 bg-gradient-to-r from-red-50 to-rose-50' 
                  : 'border-slate-200 bg-white'
              }`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-slate-900">{cf.scenario}</h3>
                    <p className="text-sm text-slate-500 mt-1">{cf.change}</p>
                  </div>
                  {cf.decision_flipped && (
                    <span className="px-3 py-1.5 rounded-lg text-xs font-black text-white shadow-sm flex-shrink-0"
                          style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)' }}>
                      DECISION FLIPPED
                    </span>
                  )}
                </div>
                <div className="mt-4 grid grid-cols-3 gap-4">
                  <div className="bg-white/80 rounded-lg p-3 border border-slate-100">
                    <p className="text-xs text-slate-500 font-medium mb-1">Original</p>
                    <p className="text-lg font-bold text-slate-800">{(cf.original_probability * 100).toFixed(1)}%</p>
                  </div>
                  <div className="bg-white/80 rounded-lg p-3 border border-slate-100">
                    <p className="text-xs text-slate-500 font-medium mb-1">New</p>
                    <p className="text-lg font-bold text-slate-800">{(cf.new_probability * 100).toFixed(1)}%</p>
                  </div>
                  <div className="bg-white/80 rounded-lg p-3 border border-slate-100">
                    <p className="text-xs text-slate-500 font-medium mb-1">Change</p>
                    <p className="text-lg font-bold text-red-600">-{(cf.probability_change * 100).toFixed(1)}%</p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-slate-600 leading-relaxed">{cf.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Drift Monitoring */}
      <div className="glass-card rounded-2xl p-6 md:p-8 animate-slide-up stagger-5">
        <div className="flex items-center gap-3 mb-6">
          <div className="feature-icon" style={{ background: 'linear-gradient(135deg, #eef2ff, #e0e7ff)' }}>
            <TrendingUp className="w-6 h-6 text-primary-600" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">6-Week Bias Drift Monitoring</h2>
        </div>
        
        <div className="h-80 mb-8 bg-white/50 rounded-xl p-4 border border-slate-100">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={drift}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="week" label={{ value: 'Week', position: 'insideBottom', offset: -5 }} stroke="#94a3b8" fontSize={12} />
              <YAxis domain={[0.6, 1.0]} label={{ value: 'DIR Value', angle: -90, position: 'insideLeft' }} stroke="#94a3b8" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '12px', 
                  border: '1px solid #e2e8f0', 
                  boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                  fontSize: '13px'
                }} 
              />
              <Line type="monotone" dataKey="dir_value" stroke="#6366f1" strokeWidth={3} dot={{ r: 6, fill: '#6366f1', strokeWidth: 3, stroke: '#fff' }} activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {drift.map((week, idx) => (
            <div key={idx} className={`text-center p-3 rounded-xl transition-all hover:scale-105 ${
              week.status === 'ALERT' 
                ? 'bg-gradient-to-b from-red-50 to-red-100 border-2 border-red-300' 
                : 'bg-gradient-to-b from-emerald-50 to-emerald-100 border border-emerald-200'
            }`}>
              <p className="text-[11px] text-slate-500 font-medium">Week {week.week}</p>
              <p className="text-lg font-black text-slate-800 mt-1">{week.dir_value.toFixed(2)}</p>
              {week.alert_triggered && (
                <AlertTriangle className="w-4 h-4 text-red-500 mx-auto mt-1" />
              )}
            </div>
          ))}
        </div>

        {drift.some(d => d.alert_triggered) && (
          <div className="mt-6 p-5 bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 rounded-xl animate-fade-in">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h4 className="font-bold text-red-900">Alert: DIR Below Threshold</h4>
                <p className="text-sm text-red-700">
                  Disparate Impact Ratio dropped below 0.80 threshold in Week 5. Immediate investigation required.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mitigation */}
      <div className="glass-card rounded-2xl p-6 md:p-8 animate-slide-up">
        <div className="flex items-center gap-3 mb-6">
          <div className="feature-icon" style={{ background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)' }}>
            <Sparkles className="w-6 h-6 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Bias Mitigation</h2>
        </div>
        
        {!mitigation ? (
          <button
            onClick={handleMitigation}
            disabled={mitigating}
            className="w-full py-4 px-6 rounded-xl font-bold text-lg text-white transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3"
            style={{ background: 'linear-gradient(135deg, #059669, #10b981)' }}
          >
            {mitigating ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Running Mitigation...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Run Bias Mitigation
              </>
            )}
          </button>
        ) : (
          <div className="space-y-6 animate-fade-in">
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
              <p className="text-emerald-900 font-bold flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
                Mitigation Applied: {mitigation.mitigation_technique}
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-5 rounded-xl bg-gradient-to-br from-red-50 to-rose-50 border border-red-200">
                <h3 className="font-bold text-lg mb-3 text-red-900">Before Mitigation</h3>
                <div className="space-y-2">
                  <p className="text-sm">DIR: <span className="font-black text-red-600 text-lg">{mitigation.before.caste.disparate_impact.value.toFixed(2)}</span></p>
                  <p className="text-sm">DPD: <span className="font-black text-red-600 text-lg">{mitigation.before.caste.demographic_parity.value.toFixed(2)}</span></p>
                </div>
              </div>
              <div className="p-5 rounded-xl bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-200">
                <h3 className="font-bold text-lg mb-3 text-emerald-900">After Mitigation</h3>
                <div className="space-y-2">
                  <p className="text-sm">DIR: <span className="font-black text-emerald-600 text-lg">{mitigation.after.caste.disparate_impact.value.toFixed(2)}</span></p>
                  <p className="text-sm">DPD: <span className="font-black text-emerald-600 text-lg">{mitigation.after.caste.demographic_parity.value.toFixed(2)}</span></p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-primary-50 rounded-xl border border-primary-200">
              <p className="text-sm text-primary-900">
                <strong>Accuracy Impact:</strong> {mitigation.accuracy_impact.before_accuracy * 100}% → {mitigation.accuracy_impact.after_accuracy * 100}% 
                (Loss: {(mitigation.accuracy_impact.accuracy_loss * 100).toFixed(1)}%)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
