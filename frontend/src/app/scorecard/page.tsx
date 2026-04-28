'use client';

import { useState, useEffect } from 'react';
import { scorecardAPI } from '@/lib/api';
import { Award, Share2, Calendar, AlertTriangle, ArrowRight, Trophy } from 'lucide-react';

export default function Scorecard() {
  const [scorecard, setScorecard] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const datasetId = typeof window !== 'undefined' ? localStorage.getItem('datasetId') || '' : '';

  useEffect(() => {
    loadScorecard();
  }, []);

  const loadScorecard = async () => {
    if (!datasetId) {
      setLoading(false);
      return;
    }

    try {
      const response = await scorecardAPI.getScorecard(datasetId);
      setScorecard(response.data);
    } catch (error) {
      console.error('Error loading scorecard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getBadgeGradient = (badge: string) => {
    switch (badge) {
      case 'Platinum': return 'linear-gradient(135deg, #7c3aed, #a855f7, #c084fc)';
      case 'Gold': return 'linear-gradient(135deg, #d97706, #f59e0b, #fbbf24)';
      case 'Silver': return 'linear-gradient(135deg, #6b7280, #9ca3af, #d1d5db)';
      case 'Bronze': return 'linear-gradient(135deg, #c2410c, #ea580c, #fb923c)';
      default: return 'linear-gradient(135deg, #6b7280, #9ca3af)';
    }
  };

  const getBadgeBg = (badge: string) => {
    switch (badge) {
      case 'Platinum': return 'from-violet-50 to-purple-50';
      case 'Gold': return 'from-amber-50 to-yellow-50';
      case 'Silver': return 'from-slate-50 to-gray-100';
      case 'Bronze': return 'from-orange-50 to-amber-50';
      default: return 'from-slate-50 to-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center animate-fade-in">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto" />
          <p className="mt-6 text-lg text-slate-500 font-medium">Loading scorecard...</p>
        </div>
      </div>
    );
  }

  if (!scorecard) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="glass-card rounded-3xl p-12 max-w-lg mx-auto">
          <div className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center"
               style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)' }}>
            <Award className="w-10 h-10 text-amber-600" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 mb-3">No Scorecard Available</h2>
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
      {/* Scorecard Header */}
      <div className="hero-gradient rounded-3xl p-8 md:p-10 text-white shadow-2xl animate-fade-in">
        <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="w-5 h-5 text-amber-300" />
              <span className="text-sm font-semibold text-amber-200 tracking-wide uppercase">Certification</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">MirrorTest Scorecard</h1>
            <p className="text-white/70 text-lg">AI Fairness Certification & Transparency Report</p>
          </div>
          <button className="stat-pill px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold hover:bg-white/30 transition-colors">
            <Share2 className="w-4 h-4" />
            Share Scorecard
          </button>
        </div>
      </div>

      {/* Main Score */}
      <div className="glass-card rounded-2xl p-8 animate-slide-up stagger-1">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div className="text-center">
            <div className="inline-flex flex-col items-center p-10 rounded-3xl shadow-2xl"
                 style={{ background: getBadgeGradient(scorecard.badge) }}>
              <Award className="w-14 h-14 text-white mb-3 animate-float" />
              <p className="text-6xl font-black text-white drop-shadow-lg">{scorecard.overall_score}</p>
              <p className="text-2xl font-bold text-white/90 mt-2">{scorecard.badge}</p>
              <p className="text-lg text-white/75 mt-1">Grade: {scorecard.grade}</p>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-xl font-extrabold text-slate-900 mb-4 tracking-tight">Score Breakdown</h3>
            <div className="space-y-4">
              {Object.entries(scorecard.attribute_scores).map(([attr, score]: [string, any]) => (
                <div key={attr}>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-sm font-semibold capitalize text-slate-700">{attr.replace(/_/g, ' ')}</span>
                    <span className="text-sm font-black text-slate-900">{score}/100</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-3 rounded-full transition-all duration-1000 ease-out"
                      style={{
                        width: `${score}%`,
                        background: score >= 80
                          ? 'linear-gradient(90deg, #10b981, #34d399)'
                          : score >= 60
                          ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
                          : 'linear-gradient(90deg, #ef4444, #f87171)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-gradient-to-br from-primary-50 to-indigo-50 border border-primary-100">
                <p className="text-xs text-slate-500 font-medium mb-1">Metrics Passed</p>
                <p className="text-2xl font-black text-primary-900">
                  {scorecard.passed_metrics}/{scorecard.total_metrics}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-gradient-to-br from-red-50 to-rose-50 border border-red-100">
                <p className="text-xs text-slate-500 font-medium mb-1">Critical Issues</p>
                <p className="text-2xl font-black text-red-900">{scorecard.critical_issues}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Certification Details */}
      <div className="glass-card rounded-2xl p-6 md:p-8 animate-slide-up stagger-2">
        <h2 className="text-2xl font-extrabold text-slate-900 mb-6 tracking-tight">Certification Details</h2>
        
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Calendar, label: 'Certified On', value: new Date(scorecard.certified_at).toLocaleDateString() },
            { icon: Calendar, label: 'Valid Until', value: new Date(scorecard.valid_until).toLocaleDateString() },
            { icon: Share2, label: 'Verification URL', value: scorecard.shareable_url, isUrl: true },
          ].map((item, idx) => (
            <div key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-slate-50/80 border border-slate-100">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                   style={{ background: 'linear-gradient(135deg, #eef2ff, #e0e7ff)' }}>
                <item.icon className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">{item.label}</p>
                <p className={`font-bold ${item.isUrl ? 'text-xs text-primary-600 break-all' : 'text-slate-900'}`}>
                  {item.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Critical Issues Alert */}
      {scorecard.critical_issues > 0 && (
        <div className="rounded-2xl p-6 bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-200 animate-fade-in">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-red-900 mb-2">Critical Bias Issues Detected</h3>
              <p className="text-red-700 leading-relaxed">
                This system has {scorecard.critical_issues} critical intersectional bias issue(s) that require immediate attention.
                Deployment is not recommended until these issues are resolved.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Badge System Explanation */}
      <div className="glass-card rounded-2xl p-6 md:p-8 animate-slide-up stagger-3">
        <h2 className="text-2xl font-extrabold text-slate-900 mb-6 tracking-tight">MirrorTest Badge System</h2>
        
        <div className="grid md:grid-cols-4 gap-5">
          {[
            { name: 'Platinum', range: '90-100', desc: 'Exceptional fairness', gradient: 'linear-gradient(135deg, #7c3aed, #a855f7)', bg: 'bg-violet-50' },
            { name: 'Gold', range: '75-89', desc: 'Good fairness', gradient: 'linear-gradient(135deg, #d97706, #f59e0b)', bg: 'bg-amber-50' },
            { name: 'Silver', range: '60-74', desc: 'Acceptable with caveats', gradient: 'linear-gradient(135deg, #6b7280, #9ca3af)', bg: 'bg-slate-50' },
            { name: 'Bronze', range: 'Below 60', desc: 'Requires improvement', gradient: 'linear-gradient(135deg, #c2410c, #ea580c)', bg: 'bg-orange-50' },
          ].map((badge, idx) => (
            <div key={idx} className={`text-center p-5 rounded-2xl ${badge.bg} border border-slate-100 transition-all hover:shadow-lg hover:-translate-y-1 animate-scale-in stagger-${idx + 1}`}>
              <div className="w-16 h-16 rounded-2xl mx-auto mb-3 flex items-center justify-center shadow-lg"
                   style={{ background: badge.gradient }}>
                <Award className="w-8 h-8 text-white" />
              </div>
              <p className="font-bold text-slate-900">{badge.name}</p>
              <p className="text-sm text-slate-500 mt-1">{badge.range}</p>
              <p className="text-xs text-slate-400 mt-2">{badge.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
