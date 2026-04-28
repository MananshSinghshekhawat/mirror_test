'use client';

import { useState } from 'react';
import { complaintAPI } from '@/lib/api';
import { Users, CheckCircle, AlertCircle, Shield, Phone, Mail, MapPin, ArrowRight, Sparkles } from 'lucide-react';

export default function Complaints() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    affected_group: '',
    description: '',
    evidence: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error when user starts typing
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: '',
      });
    }
  };

  const validateForm = () => {
    const newErrors: any = {};
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.affected_group) newErrors.affected_group = 'Please select an affected group';
    if (!formData.description.trim()) newErrors.description = 'Description is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await complaintAPI.submitComplaint(formData);
      setTrackingNumber(response.data.tracking_number);
      setSubmitted(true);
    } catch (error) {
      alert('Error submitting complaint. Please try again.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto animate-fade-in">
        <div className="glass-card rounded-3xl p-10 text-center">
          <div className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center"
               style={{ background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)' }}>
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">Complaint Submitted Successfully</h1>
          <p className="text-slate-500 mb-8 leading-relaxed">
            Thank you for reporting this issue. Our team will review your complaint within 72 hours.
          </p>
          
          <div className="p-6 rounded-2xl bg-gradient-to-r from-primary-50 to-indigo-50 border border-primary-100 mb-8">
            <p className="text-xs text-slate-500 font-medium mb-2 uppercase tracking-wider">Your Tracking Number</p>
            <p className="text-3xl font-black text-primary-700">{trackingNumber}</p>
          </div>

          <div className="text-left bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8">
            <h3 className="font-bold text-lg mb-4 text-slate-900">What Happens Next?</h3>
            <ul className="space-y-3">
              {[
                'Our bias investigation team will review your complaint',
                'You will receive an email confirmation within 24 hours',
                'A detailed response will be provided within 72 hours',
                'If bias is confirmed, corrective action will be initiated'
              ].map((step, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-black text-white"
                       style={{ background: 'linear-gradient(135deg, #059669, #10b981)' }}>
                    {idx + 1}
                  </div>
                  <span className="text-sm text-slate-600">{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            onClick={() => {
              setSubmitted(false);
              setFormData({
                name: '',
                email: '',
                phone: '',
                affected_group: '',
                description: '',
                evidence: '',
              });
            }}
            className="btn-primary inline-flex items-center gap-2"
          >
            Submit Another Complaint
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-3xl p-8 md:p-10 text-white shadow-2xl animate-fade-in relative overflow-hidden"
           style={{ background: 'linear-gradient(135deg, #c2410c, #ea580c, #f97316)' }}>
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-10"
             style={{ background: 'radial-gradient(circle, #fbbf24, transparent)', filter: 'blur(60px)' }} />
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white/15 backdrop-blur-sm">
              <Users className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-1">Community Complaint Portal</h1>
              <p className="text-lg text-white/80">
                Report AI bias and discrimination — Your voice matters
              </p>
            </div>
          </div>
          
          <div className="mt-6 stat-pill p-4 rounded-xl inline-flex items-start gap-3">
            <Shield className="w-5 h-5 text-amber-300 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-white/90">
              <strong>Your Rights:</strong> Right to explanation • Right to appeal • Right to human review • 
              Response within 72 hours
            </p>
          </div>
        </div>
      </div>

      {/* Complaint Form */}
      <div className="glass-card rounded-2xl p-6 md:p-8 animate-slide-up stagger-1">
        <h2 className="text-2xl font-extrabold text-slate-900 mb-2 tracking-tight">File a Complaint</h2>
        <p className="text-slate-500 text-sm mb-8">
          All fields marked with * are required. Your information will be kept confidential.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`w-full px-4 py-3.5 border-2 rounded-xl text-sm transition-all duration-200 bg-white ${
                  errors.name ? 'border-red-400' : 'border-slate-200'
                }`}
                placeholder="Enter your full name"
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3 h-3" /> {errors.name}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-4 py-3.5 border-2 rounded-xl text-sm transition-all duration-200 bg-white ${
                  errors.email ? 'border-red-400' : 'border-slate-200'
                }`}
                placeholder="your.email@example.com"
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3 h-3" /> {errors.email}
                </p>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={`w-full px-4 py-3.5 border-2 rounded-xl text-sm transition-all duration-200 bg-white ${
                  errors.phone ? 'border-red-400' : 'border-slate-200'
                }`}
                placeholder="+91 XXXXX XXXXX"
              />
              {errors.phone && (
                <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3 h-3" /> {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Affected Group <span className="text-red-500">*</span>
              </label>
              <select
                name="affected_group"
                value={formData.affected_group}
                onChange={handleChange}
                className={`w-full px-4 py-3.5 border-2 rounded-xl text-sm transition-all duration-200 bg-white ${
                  errors.affected_group ? 'border-red-400' : 'border-slate-200'
                }`}
              >
                <option value="">Select affected group</option>
                <option value="caste">Caste-based discrimination</option>
                <option value="religion">Religion-based discrimination</option>
                <option value="geography">Geographic discrimination (rural/urban)</option>
                <option value="gender">Gender discrimination</option>
                <option value="education">Education background discrimination</option>
                <option value="intersectional">Intersectional discrimination (multiple factors)</option>
                <option value="other">Other</option>
              </select>
              {errors.affected_group && (
                <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3 h-3" /> {errors.affected_group}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Description of Issue <span className="text-red-500">*</span>
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={6}
              className={`w-full px-4 py-3.5 border-2 rounded-xl text-sm transition-all duration-200 bg-white resize-none ${
                errors.description ? 'border-red-400' : 'border-slate-200'
              }`}
              placeholder="Please describe the bias or discrimination you experienced. Include details about the decision, when it happened, and why you believe it was unfair..."
            />
            {errors.description && (
              <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3 h-3" /> {errors.description}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Evidence or Supporting Documents <span className="text-slate-400">(Optional)</span>
            </label>
            <textarea
              name="evidence"
              value={formData.evidence}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-3.5 border-2 border-slate-200 rounded-xl text-sm transition-all duration-200 bg-white resize-none"
              placeholder="Describe any evidence, screenshots, or documents that support your complaint..."
            />
            <p className="text-xs text-slate-400 mt-1.5">
              You can also email evidence to grievance@mirrortest.in with your tracking number
            </p>
          </div>

          <div className="p-5 rounded-xl bg-gradient-to-r from-primary-50 to-indigo-50 border border-primary-100">
            <p className="text-sm text-primary-900">
              <strong>🌐 Multi-Language Support:</strong> This complaint form is available in English, Hindi, Tamil, Bengali, 
              and 18 other Indian languages. Contact us for assistance in your preferred language.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 px-6 rounded-xl font-bold text-lg text-white transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3"
            style={{ background: 'linear-gradient(135deg, #c2410c, #ea580c, #f97316)' }}
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Submitting Complaint...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Submit Complaint
              </>
            )}
          </button>
        </form>
      </div>

      {/* Contact Information */}
      <div className="glass-card rounded-2xl p-6 md:p-8 animate-slide-up stagger-2">
        <h2 className="text-2xl font-extrabold text-slate-900 mb-6 tracking-tight">Other Ways to Reach Us</h2>
        
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { icon: Mail, title: 'Email', info: 'grievance@mirrortest.in', sub: 'Response within 24 hours', bg: 'linear-gradient(135deg, #eef2ff, #e0e7ff)', color: '#4f46e5' },
            { icon: Phone, title: 'Toll-Free Helpline', info: '1800-XXX-XXXX', sub: 'Mon-Sat, 9 AM - 6 PM IST', bg: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', color: '#059669' },
            { icon: MapPin, title: 'Postal Address', info: 'MirrorTest Grievance Officer', sub: 'New Delhi, India', bg: 'linear-gradient(135deg, #fff7ed, #fed7aa)', color: '#ea580c' },
          ].map((item, idx) => (
            <div key={idx} className="text-center p-6 rounded-2xl bg-white border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center"
                   style={{ background: item.bg }}>
                <item.icon className="w-5 h-5" style={{ color: item.color }} />
              </div>
              <p className="font-bold text-slate-900 mb-1">{item.title}</p>
              <p className="text-sm font-semibold" style={{ color: item.color }}>{item.info}</p>
              <p className="text-xs text-slate-400 mt-1">{item.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
