# MirrorTest - Quick Start Guide

## 🚀 Application is Running!

Both servers are now running:
- **Backend (FastAPI)**: http://localhost:8000
- **Frontend (Next.js)**: http://localhost:3000

Click the preview button to open the application in your browser.

## 📋 Demo Checklist (4 Minutes)

### Minute 1: Dashboard & Dataset Selection
1. ✅ Open http://localhost:3000
2. ✅ Click "Healthcare Dataset" or "Loan Dataset"
3. ✅ Wait for confirmation message
4. ✅ Click "Run Comprehensive Bias Scan"
5. ✅ You'll be redirected to Audit Results

### Minute 2: Audit Results
1. ✅ View the 4 fairness metric cards (caste, location, gender, education)
2. ✅ Notice RED cards = FAIL, GREEN cards = PASS
3. ✅ Scroll to Intersectional Heatmap
4. ✅ Find the CRITICAL tag on "Rural SC Women from UP/Bihar"
5. ✅ Review SHAP explanation showing feature contributions
6. ✅ Examine Counterfactuals - see how changing caste flips decision

### Minute 3: Drift & Mitigation
1. ✅ Check 6-week drift monitoring chart
2. ✅ Notice DIR drops below 0.80 threshold (red alerts)
3. ✅ Click "Run Bias Mitigation" button
4. ✅ View before/after comparison
5. ✅ See DIR improvement with minimal accuracy loss

### Minute 4: Reports & Community
1. ✅ Navigate to "Reports" from top menu
2. ✅ Click "Generate All Reports"
3. ✅ Click "View Report" on any of the 3 report types
4. ✅ Try the AI Investigator Chat (type any question)
5. ✅ Navigate to "Scorecard" - see the badge system
6. ✅ Navigate to "File Complaint" - see the community portal

## 🎯 Key Demo Points to Highlight

### Indian Context
- "We audit bias across 7 Indian-specific protected attributes including caste, religion, state, and first-generation education status"

### Intersectional Bias
- "Our platform detects compounded discrimination - rural SC women from UP/Bihar face the highest bias"

### Counterfactual Evidence
- "We can prove discrimination by showing that if only the caste changes, the decision flips from rejected to approved"

### Regulatory Compliance
- "All reports are aligned with India's DPDP Act 2023 and constitutional protections"

### Production Ready
- "6-week drift monitoring ensures bias doesn't creep back in after deployment"

## 🐛 Troubleshooting

### If pages show "No Data Available"
- Make sure you selected a dataset and ran the scan from the dashboard first
- The dataset ID is stored in localStorage automatically

### If backend connection fails
- Ensure backend is running on http://localhost:8000
- Check terminal for any Python errors

### If frontend doesn't load
- Ensure frontend is running on http://localhost:3000
- Try refreshing the page
- Check browser console for errors

## 📊 What the Judges Will See

1. **Professional Dashboard** - Modern enterprise UI with gradient backgrounds
2. **Real-time Bias Metrics** - Color-coded pass/fail indicators
3. **Intersectional Heatmap** - Table highlighting critical subgroups
4. **SHAP Explanations** - Visual feature contribution bars
5. **Counterfactual Cards** - Clear before/after decision comparisons
6. **Drift Charts** - Line graph with alert indicators
7. **Mitigation Results** - Before/after fairness improvements
8. **Three Report Types** - Technical, compliance, community
9. **AI Chat Interface** - Mock investigator conversation
10. **Public Scorecard** - Badge system with score breakdown
11. **Complaint Portal** - Full form with validation

## 💡 Pro Tips

- Start with Healthcare dataset - more relatable
- Spend most time on counterfactuals - most impactful demo
- Mention "DPDP Act 2023" - shows regulatory awareness
- Emphasize "intersectional bias" - advanced feature
- End with community portal - shows real-world impact

## 🎉 You're Ready!

The application is fully functional and demo-ready. All buttons work, all data is realistic, and the flow is optimized for a 4-minute presentation.

Good luck with your hackathon! 🚀
