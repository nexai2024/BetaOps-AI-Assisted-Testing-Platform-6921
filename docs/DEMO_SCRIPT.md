# BetaOps Demo Script

This demo script showcases the core capabilities of BetaOps through two realistic scenarios: a simple SPA and a regulated healthcare application.

## 🎬 Demo Overview

**Duration:** 15-20 minutes  
**Audience:** Development teams, QA managers, compliance officers  
**Goal:** Demonstrate how BetaOps streamlines AI-assisted beta testing across different project types

## 🚀 Pre-Demo Setup

1. **Environment Check**
   ```bash
   # Ensure services are running
   docker-compose up -d
   npm run db:migrate
   npm run db:seed
   npm run dev
   ```

2. **Browser Setup**
   - Open http://localhost:5173
   - Have GitHub and Slack tabs ready for integration demos
   - Prepare sample files for evidence upload

3. **Demo Data Verification**
   - Login with: demo@betaops.dev / demo123
   - Verify 2 projects exist: TodoApp SPA, MedRecord Portal
   - Check that test cycles and features are populated

## 📋 Demo Script

### Act 1: Platform Overview (3 minutes)

**Narrator:** "BetaOps is an AI-assisted beta testing platform that helps teams manage testing across simple SPAs and complex regulated systems."

1. **Dashboard Tour**
   - Show main dashboard with key metrics
   - Highlight active test cycles, pass rates, critical issues
   - Point out recent activity feed

2. **Project Overview**
   - Navigate to Projects page
   - Show contrast between TodoApp SPA (low risk) and MedRecord Portal (HIPAA-compliant)
   - Explain risk levels and compliance modes

**Key Points:**
- Single platform for different project complexities
- Risk-based approach to testing
- Real-time visibility into test health

### Act 2: Simple SPA Workflow (5 minutes)

**Scenario:** "Let's see how a small team uses BetaOps for their TodoApp SPA."

1. **Project Deep Dive**
   - Click into TodoApp SPA project
   - Show project stats: 92% pass rate, 8 active testers
   - Navigate through tabs: Overview, Features, Test Cycles

2. **Feature Management**
   - Show feature hierarchy: Task Management, User Auth, Dark Mode
   - Explain feature-based test organization
   - Point out pass rates per feature

3. **AI-Generated Test Cases**
   - Navigate to a test cycle
   - Show AI-generated user stories and test cases
   - Explain provenance tracking (AI vs Manual)
   - Demo editing/curating AI suggestions

4. **Test Execution**
   - Show test execution board (Kanban view)
   - Demonstrate evidence upload (screenshots, logs)
   - Show electronic sign-off process

**Key Points:**
- Fast setup for simple projects
- AI accelerates test case generation
- Evidence-based testing with audit trail

### Act 3: Regulated Healthcare App (6 minutes)

**Scenario:** "Now let's see how BetaOps handles a HIPAA-compliant medical records system."

1. **Compliance Mode Overview**
   - Switch to MedRecord Portal project
   - Show compliance badges and high-risk indicators
   - Explain dual sign-off requirements

2. **Enhanced Security Features**
   - Show PII redaction controls
   - Demonstrate role-based access restrictions
   - Explain audit trail requirements

3. **Quality Gates**
   - Show quality gate configuration
   - Explain 100% critical test pass requirement
   - Demo release blocking on gate failures

4. **Audit & Compliance**
   - Navigate to audit events
   - Show comprehensive logging
   - Demo evidence bundle export
   - Explain regulatory reporting capabilities

**Key Points:**
- Same platform, enhanced controls
- Automated compliance enforcement
- Comprehensive audit trails
- Regulatory reporting ready

### Act 4: GitHub Integration (4 minutes)

**Scenario:** "Let's see how BetaOps integrates with your development workflow."

1. **Issue Creation**
   - Show failed test case
   - Demonstrate one-click GitHub issue creation
   - Show rich context: repro steps, environment, evidence

2. **Bidirectional Sync**
   - Show GitHub issue status
   - Explain auto-retest triggers
   - Demo PR checks integration

3. **AI Root Cause Analysis**
   - Show AI-suggested root causes
   - Explain commit diff analysis
   - Demo draft PR generation

**Key Points:**
- Seamless developer workflow integration
- Rich context for faster debugging
- AI-powered insights

### Act 5: Analytics & Insights (2 minutes)

**Scenario:** "Finally, let's look at the insights BetaOps provides."

1. **Trend Analysis**
   - Show test trend charts
   - Explain flaky test detection
   - Point out escape defect tracking

2. **AI-Generated Reports**
   - Show weekly risk assessment
   - Explain recommended test scope
   - Demonstrate coverage analysis

**Key Points:**
- Data-driven testing decisions
- Proactive risk identification
- Continuous improvement insights

## 🎯 Demo Closing

**Summary Points:**
1. **Unified Platform:** Single solution for simple and complex projects
2. **AI-Powered:** Intelligent test generation and insights
3. **Compliance-Ready:** Built-in regulatory support
4. **Developer-Friendly:** Seamless workflow integration
5. **Evidence-Based:** Comprehensive audit trails

**Call to Action:**
- "Ready to transform your beta testing process?"
- "Let's discuss your specific requirements"
- "Questions about compliance or integration?"

## 🛠️ Troubleshooting

### Common Issues

1. **Database Connection Failed**
   ```bash
   docker-compose restart postgres
   npm run db:migrate
   ```

2. **Seed Data Missing**
   ```bash
   npm run db:seed
   ```

3. **Login Issues**
   - Verify demo user: demo@betaops.dev / demo123
   - Check Supabase configuration

4. **Charts Not Loading**
   - Refresh page
   - Check browser console for errors

### Backup Demo Data

If live demo fails, use these talking points with static screenshots:

1. **Dashboard Screenshot:** Show metrics overview
2. **Project Comparison:** Side-by-side SPA vs Healthcare
3. **Test Execution:** Kanban board with evidence
4. **GitHub Integration:** Issue creation flow
5. **Analytics:** Trend charts and insights

## 📝 Audience Q&A Preparation

### Likely Questions

**Q: How does AI generate test cases?**
A: We analyze repo signals (commits, PRs, README), project context, and risk profiles to generate relevant user stories and test cases.

**Q: What compliance standards do you support?**
A: HIPAA, PCI-DSS, GDPR, SOX, FDA, plus custom compliance frameworks.

**Q: How do you handle PII in test evidence?**
A: Automatic PII detection, redaction controls, and role-based access ensure sensitive data protection.

**Q: Can you integrate with our existing tools?**
A: Yes - GitHub, Slack, Teams, JIRA, and custom webhooks. API-first architecture supports any integration.

**Q: What about on-premise deployment?**
A: Enterprise plans include on-premise and private cloud deployment options.

**Q: How do you price the platform?**
A: Tiered pricing based on team size and features. Free tier for small teams, enterprise pricing for compliance features.

## 🎥 Recording Tips

If recording the demo:

1. **Screen Resolution:** Use 1920x1080 for clarity
2. **Browser Zoom:** Set to 90% for better visibility
3. **Cursor Highlighting:** Enable for easier following
4. **Audio Quality:** Use external microphone
5. **Pacing:** Speak slowly and pause between sections
6. **Backup:** Have screenshots ready for any failures

## 📊 Success Metrics

Track demo effectiveness:

- **Engagement:** Questions asked, demo length
- **Follow-up:** Meetings scheduled, trials requested
- **Conversion:** POCs started, deals closed
- **Feedback:** Specific feature interest, objections raised

This demo script provides a comprehensive walkthrough of BetaOps capabilities while maintaining audience engagement and addressing real-world use cases.