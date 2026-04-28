'use client';

import { useState } from 'react';
import { reportAPI } from '@/lib/api';
import { FileText, MessageCircle, Download, Loader2, ArrowRight, X, Send, Sparkles } from 'lucide-react';

export default function Reports() {
  const [reports, setReports] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<Array<{role: string, content: string}>>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const datasetId = typeof window !== 'undefined' ? localStorage.getItem('datasetId') || '' : '';

  const handleGenerateReports = async () => {
    if (!datasetId) {
      alert('Please run a bias scan from the dashboard first.');
      return;
    }

    setLoading(true);
    try {
      const response = await reportAPI.generateReports(datasetId);
      setReports(response.data);
      alert('Reports generated successfully!');
    } catch (error) {
      alert('Error generating reports');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const userMessage = { role: 'user', content: chatInput };
    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setChatLoading(true);

    // Mock investigator response
    setTimeout(() => {
      const responses = [
        "Based on the bias audit results, I recommend focusing on the intersectional bias affecting rural SC women. This is a critical finding that requires immediate attention.",
        "The disparate impact ratio of 0.74 for caste is below the legal threshold. You should implement reweighting before deployment.",
        "I've reviewed the counterfactual analysis. The fact that changing caste alone flips the decision is strong evidence of algorithmic discrimination.",
        "For DPDP compliance, ensure you're maintaining audit trails and providing explanations for all adverse decisions.",
        "The 6-week drift pattern shows increasing bias. This suggests the underlying data distribution is shifting, and you may need to retrain with fairness constraints."
      ];
      
      const aiResponse = {
        role: 'assistant',
        content: responses[Math.floor(Math.random() * responses.length)]
      };
      
      setChatMessages(prev => [...prev, aiResponse]);
      setChatLoading(false);
    }, 1500);
  };

  const renderReportContent = (report: any, type: string) => {
    if (!report) return null;

    return (
      <div className="space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <h3 className="text-2xl font-extrabold text-slate-900">{report.report_type}</h3>
          <p className="text-sm text-slate-500 mt-1">Generated: {new Date(report.generated_at).toLocaleString()}</p>
        </div>

        {type === 'technical' && (
          <>
            <div>
              <h4 className="font-bold text-lg mb-3 text-slate-900">Executive Summary</h4>
              <div className="p-5 rounded-xl bg-gradient-to-r from-primary-50 to-indigo-50 border border-primary-100">
                <p className="text-sm"><strong>Overall Fairness Score:</strong> {report.executive_summary.overall_fairness_score}/100</p>
                <p className="text-sm mt-2"><strong>Recommendation:</strong> {report.executive_summary.recommendation}</p>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-3 text-slate-900">Critical Findings</h4>
              <ul className="space-y-2">
                {report.executive_summary.critical_findings.map((finding: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-red-50/60 border border-red-100">
                    <span className="w-2 h-2 rounded-full bg-red-500 mt-1.5 flex-shrink-0" />
                    <span className="text-sm text-slate-700">{finding}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-3 text-slate-900">Technical Recommendations</h4>
              <ul className="space-y-2">
                {report.technical_recommendations.map((rec: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <ArrowRight className="w-4 h-4 text-primary-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-slate-700">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {type === 'compliance' && (
          <>
            <div>
              <h4 className="font-bold text-lg mb-3 text-slate-900">Compliance Assessment</h4>
              <div className={`p-5 rounded-xl border ${
                report.compliance_assessment.overall_status === 'COMPLIANT' 
                  ? 'bg-emerald-50 border-emerald-200' 
                  : 'bg-amber-50 border-amber-200'
              }`}>
                <p className="font-bold text-lg">Status: {report.compliance_assessment.overall_status}</p>
                <p className="text-sm mt-2">Score: {report.compliance_assessment.compliance_score}/100</p>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-3 text-slate-900">DPDP Requirements</h4>
              <div className="space-y-3">
                {Object.entries(report.dpdp_requirements).map(([key, value]: [string, any]) => (
                  <div key={key} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="font-semibold capitalize text-slate-800">{key.replace(/_/g, ' ')}</p>
                    <p className="text-sm mt-1">
                      Status: <span className={`font-bold ${
                        value.status === 'COMPLIANT' ? 'text-emerald-600' : 'text-amber-600'
                      }`}>{value.status}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{value.details}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {type === 'community' && (
          <>
            <div>
              <h4 className="font-bold text-lg mb-3 text-slate-900">What We Found</h4>
              <p className="text-slate-600 leading-relaxed">{report.plain_language_summary.what_we_found}</p>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-3 text-slate-900">Key Findings</h4>
              <div className="space-y-3">
                {report.key_findings.map((finding: any, idx: number) => (
                  <div key={idx} className="p-5 border-l-4 border-red-500 bg-gradient-to-r from-red-50 to-rose-50 rounded-r-xl">
                    <p className="font-bold text-slate-900">{finding.finding}</p>
                    <p className="text-sm mt-1 text-slate-600">{finding.impact}</p>
                    <p className="text-xs text-slate-500 mt-2">Evidence: {finding.evidence}</p>
                    <span className={`inline-block mt-3 px-3 py-1 rounded-lg text-xs font-bold text-white ${
                      finding.severity === 'CRITICAL' ? 'bg-red-600' :
                      finding.severity === 'HIGH' ? 'bg-red-500' :
                      'bg-amber-500'
                    }`}>
                      {finding.severity}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-3 text-slate-900">Your Rights</h4>
              <ul className="space-y-2">
                {report.community_rights.map((right: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-emerald-50/60 border border-emerald-100">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span className="text-sm text-slate-700">{right}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="hero-gradient rounded-3xl p-8 md:p-10 text-white shadow-2xl animate-fade-in">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-5 h-5 text-primary-200" />
            <span className="text-sm font-semibold text-primary-200 tracking-wide uppercase">Documentation</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">Generate Audit Reports</h1>
          <p className="text-white/70 text-lg">Technical, compliance, and community-facing reports</p>
        </div>
      </div>

      {/* Generate Button */}
      <div className="glass-card rounded-2xl p-6 md:p-8 animate-slide-up stagger-1">
        <button
          onClick={handleGenerateReports}
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center gap-3"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Generating Reports...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate All Reports
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>

      {/* Report Cards */}
      {reports && (
        <div className="grid md:grid-cols-3 gap-6 animate-slide-up stagger-2">
          {[
            { type: 'technical', title: 'Technical Report', desc: 'Detailed fairness metrics, methodology, and technical recommendations', color: '#4f46e5', bg: 'linear-gradient(135deg, #eef2ff, #e0e7ff)' },
            { type: 'compliance', title: 'Compliance Report', desc: 'DPDP Act 2023 compliance assessment and regulatory requirements', color: '#059669', bg: 'linear-gradient(135deg, #f0fdf4, #dcfce7)' },
            { type: 'community', title: 'Community Report', desc: 'Plain-language summary for affected communities and stakeholders', color: '#ea580c', bg: 'linear-gradient(135deg, #fff7ed, #fed7aa)' },
          ].map((report) => (
            <div key={report.type} className="feature-card">
              <div className="feature-icon" style={{ background: report.bg }}>
                <FileText className="w-6 h-6" style={{ color: report.color }} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">{report.title}</h3>
              <p className="text-sm text-slate-500 mb-5 leading-relaxed">{report.desc}</p>
              <button
                onClick={() => setSelectedReport(report.type)}
                className="w-full py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:shadow-lg hover:-translate-y-0.5"
                style={{ background: report.color }}
              >
                View Report
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Report Modal */}
      {selectedReport && reports && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-slate-200 p-5 flex justify-between items-center rounded-t-2xl">
              <h2 className="text-xl font-extrabold text-slate-900">Report Preview</h2>
              <button
                onClick={() => setSelectedReport(null)}
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>
            <div className="p-6 md:p-8">
              {renderReportContent(
                selectedReport === 'technical' ? reports.technical_report :
                selectedReport === 'compliance' ? reports.compliance_report :
                reports.community_report,
                selectedReport
              )}
              <button className="mt-8 btn-primary w-full flex items-center justify-center gap-2">
                <Download className="w-5 h-5" />
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Investigator Chat */}
      <div className="glass-card rounded-2xl p-6 md:p-8 animate-slide-up stagger-3">
        <div className="flex items-center gap-3 mb-2">
          <div className="feature-icon" style={{ background: 'linear-gradient(135deg, #eef2ff, #e0e7ff)' }}>
            <MessageCircle className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">AI Bias Investigator Chat</h2>
            <p className="text-sm text-slate-500 mt-0.5">Ask questions about the audit findings and recommendations</p>
          </div>
        </div>

        <div className="bg-slate-50/80 rounded-2xl p-5 h-96 overflow-y-auto mb-4 space-y-4 border border-slate-100 mt-6">
          {chatMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                   style={{ background: 'linear-gradient(135deg, #eef2ff, #e0e7ff)' }}>
                <MessageCircle className="w-8 h-8 text-primary-400" />
              </div>
              <p className="text-slate-400 font-medium">Start a conversation with the bias investigator...</p>
              <p className="text-xs text-slate-300 mt-2">Ask about fairness metrics, compliance, or remediation strategies</p>
            </div>
          ) : (
            chatMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl p-4 ${
                  msg.role === 'user' 
                    ? 'text-white shadow-lg' 
                    : 'bg-white border border-slate-200 shadow-sm text-slate-700'
                }`} style={msg.role === 'user' ? { background: 'linear-gradient(135deg, #4f46e5, #6366f1)' } : {}}>
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                </div>
              </div>
            ))
          )}
          {chatLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                <div className="flex gap-1.5">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" 
                         style={{ animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask about bias findings, recommendations, or compliance..."
            className="flex-1 px-5 py-3.5 border-2 border-slate-200 rounded-xl text-sm transition-all duration-200 bg-white"
          />
          <button
            onClick={handleSendMessage}
            disabled={chatLoading}
            className="px-5 py-3.5 rounded-xl text-white font-semibold transition-all hover:shadow-lg disabled:opacity-50 flex items-center gap-2"
            style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1)' }}
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
