# BetaOps - AI-Assisted Beta Testing Management Platform

BetaOps is a production-ready web application that helps individual developers and small software shops manage AI-assisted beta testing across simple SPA projects and complex, regulated systems.

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   External      │
│   (React)       │    │   (Node.js)     │    │   Services      │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ • Dashboard     │◄──►│ • API Routes    │◄──►│ • GitHub API    │
│ • Test Cycles   │    │ • AI Services   │    │ • OpenAI/Claude │
│ • Issue Mgmt    │    │ • Webhooks      │    │ • Supabase      │
│ • Compliance    │    │ • Background    │    │ • File Storage  │
│ • Analytics     │    │   Jobs          │    │ • Notifications │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Core Features

### 1. Project & Context Management
- **Projects**: Repository links, environments, regulatory compliance (HIPAA/PCI/GDPR)
- **Features**: Hierarchical components with tags and targeted testing
- **Constraints**: Browser/device matrix, performance SLOs, data sensitivity

### 2. AI-Powered Test Generation
- Generate user stories, acceptance criteria, test charters from:
  - Repository signals (README, commits, PRs, diffs)
  - Project metadata and risk profiles
- Template library for compliance, security, accessibility testing
- Manual curation with AI/manual provenance tracking

### 3. Test Cycle Management
- Create test plans and cycles with feature-based scoping
- Assign to internal/external testers with role-based access
- Email token invitations with NDA gating

### 4. Test Execution & Evidence
- Status tracking with rich evidence (screenshots, HAR files, logs)
- Electronic sign-offs with timestamp and version attestation
- AI assistance for missing steps, root cause analysis
- Integrated accessibility checks with axe-core

### 5. GitHub Integration
- One-click issue creation from failed tests
- Bidirectional sync with auto-retest workflows
- Draft PR generation for fixes
- PR checks with pass/fail status

### 6. Quality Gates & Releases
- Configurable quality gates per environment
- Test coverage visualization by feature and risk
- AI-generated release notes and change summaries
- Critical path coverage analysis

### 7. Compliance & Audit
- Configurable workflows for regulated environments
- Evidence bundle export with signed audit packets
- PII redaction controls and retention policies
- Role-based access with segregation of duties

### 8. Analytics & Insights
- Flaky test detection and failure clustering
- Trend analysis: pass rates, time-to-fix, escape defects
- AI-generated risk assessments and recommendations

## 🛠️ Technology Stack

- **Frontend**: React 18, Tailwind CSS, Framer Motion
- **Backend**: Node.js, Express, Prisma ORM
- **Database**: PostgreSQL (via Supabase)
- **AI**: OpenAI GPT-4, Claude (abstracted)
- **Storage**: Supabase Storage
- **Auth**: Supabase Auth
- **Notifications**: Email, Slack/Teams webhooks
- **Monitoring**: Sentry, OpenTelemetry

## 📦 Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- Supabase account
- GitHub App (for integration)

### Installation

1. **Clone and install dependencies**
```bash
git clone <repo-url>
cd betaops
npm install
```

2. **Environment setup**
```bash
cp .env.example .env
# Fill in your environment variables
```

3. **Database setup**
```bash
npm run db:migrate
npm run db:seed
```

4. **Start development server**
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/betaops

# Supabase
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# AI Providers
OPENAI_API_KEY=your_openai_key
ANTHROPIC_API_KEY=your_anthropic_key

# GitHub
GITHUB_APP_ID=your_app_id
GITHUB_PRIVATE_KEY=your_private_key
GITHUB_WEBHOOK_SECRET=your_webhook_secret

# Notifications
SMTP_HOST=smtp.example.com
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_pass
SLACK_WEBHOOK_URL=your_slack_webhook
```

## 🎯 Demo Script

### Scenario 1: Simple SPA Project
1. **Setup**: Create "TodoApp SPA" project, connect GitHub repo
2. **AI Generation**: Push commit → AI generates test cases for new features
3. **Execution**: Assign tests, execute with evidence upload
4. **Issue Flow**: Create GitHub issue from failure → auto-close test on fix

### Scenario 2: Regulated Healthcare App
1. **Compliance Mode**: Enable HIPAA compliance for "MedRecord Portal"
2. **Dual Sign-off**: Configure required reviewers for critical features
3. **Audit Trail**: Execute tests with PII redaction
4. **Export**: Generate signed audit bundle for compliance review

## 🏛️ Data Model

### Core Entities
- **User**: Authentication and role management
- **Project**: Application under test with metadata
- **Feature**: Hierarchical feature tree with tags
- **TestArtifact**: User stories, test cases, criteria
- **TestCycle**: Execution cycles with version tracking
- **TestCaseInstance**: Individual test execution records
- **IssueLink**: GitHub integration and sync
- **BetaTester**: External tester management
- **AuditEvent**: Compliance and change tracking

## 🔒 Security & Compliance

### RBAC (Role-Based Access Control)
- **Owner**: Full project control
- **Maintainer**: Test management and execution
- **Tester**: Test execution only
- **External Tester**: Limited access with NDA

### Data Protection
- Encryption at rest and in transit
- PII detection and redaction
- Configurable retention policies
- GDPR/CCPA compliance tools

### Audit & Compliance
- Immutable audit trail
- Electronic signatures with timestamps
- Evidence integrity verification
- Regulatory reporting tools

## 📊 Quality Gates

### Configurable Thresholds
- Critical test pass rate (default: 100%)
- Performance benchmarks
- Security scan results
- Accessibility compliance scores

### Automation Rules
- Block releases on gate failures
- Auto-retest on issue resolution
- Escalation workflows for blockers
- Risk-based test prioritization

## 🔧 Development

### Project Structure
```
src/
├── components/          # Reusable UI components
├── pages/              # Route components
├── services/           # API and business logic
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── types/              # TypeScript definitions
└── lib/                # Configuration and setup
```

### API Design
- RESTful endpoints with OpenAPI documentation
- Consistent error handling and validation
- Rate limiting and security headers
- Comprehensive logging and monitoring

### Testing Strategy
- Unit tests with Jest and React Testing Library
- Integration tests with Supertest
- E2E tests with Playwright
- Performance testing with Lighthouse CI

## 📈 Monitoring & Observability

### Metrics
- Application performance monitoring
- User engagement analytics
- Test execution metrics
- AI generation success rates

### Alerting
- Error rate thresholds
- Performance degradation
- Security incidents
- Compliance violations

## 🚀 Deployment

### Production Checklist
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] SSL certificates installed
- [ ] Monitoring setup complete
- [ ] Backup strategy implemented
- [ ] Security scan passed

### Scaling Considerations
- Horizontal scaling with load balancers
- Database read replicas
- CDN for static assets
- Background job queues
- Caching strategy

## 📚 Documentation

- [API Documentation](./docs/api.md)
- [Database Schema](./docs/schema.md)
- [Deployment Guide](./docs/deployment.md)
- [Security Guidelines](./docs/security.md)
- [Contributing Guide](./docs/contributing.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests and documentation
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](./LICENSE) file for details.

## 🆘 Support

- Documentation: [docs.betaops.dev](https://docs.betaops.dev)
- Issues: [GitHub Issues](https://github.com/betaops/betaops/issues)
- Discord: [BetaOps Community](https://discord.gg/betaops)
- Email: support@betaops.dev