# 🚀 Feature Planning & Release Governance System

> **A full-stack feature flag management and release governance platform designed to help teams safely plan, control, evaluate, and roll out application features across multiple environments.**

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Build Status](https://img.shields.io/badge/build-passing-brightgreen)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)
![Python](https://img.shields.io/badge/python-3.10+-blue)
![React](https://img.shields.io/badge/react-18+-61DAFB)

---

## 📖 Overview

Feature management is critical for modern software development, but controlling feature rollouts across multiple environments without proper tooling can be risky and chaotic. **Feature Planning & Release Governance System** solves this by providing a centralized platform for:

- **Plan:** Define and document feature flags with clear ownership
- **Control:** Enable/disable features without redeploying applications
- **Evaluate:** Deterministically assess feature access for users
- **Rollout:** Gradually release features using percentage-based rollouts
- **Target:** Whitelist specific users or groups for early access
- **Govern:** Override configurations per environment with full audit trails

The system replaces manual configuration files and environment variables with a robust, auditable feature management solution.

---

## ✨ Key Features

### Feature Flag Management
- Create and manage feature flags with metadata (name, description, type, default value)
- Enable or disable features instantly without redeployment
- Assign feature ownership to specific teams
- Support for multiple flag types (boolean, string, number, JSON)

### Multi-Environment Support
- Manage Development, Staging, and Production environments
- Seamless environment switching from the dashboard
- Maintain environment-specific configurations independently

### Percentage-Based Rollouts
- Gradually release features to a percentage of users
- **Deterministic assignment** ensures consistent user experience
- Independent rollout percentages per feature and environment
- Safe, incremental rollouts from 1% to 100%

### User Targeting
- Whitelist specific users for early feature access
- Bulk user addition for efficient targeting
- Group-based targeting (e.g., beta_users, premium_plan, internal_team)
- Flexible targeting rules management

### Environment Overrides
- Override global flag values for specific environments
- Test features in controlled environments before production release
- Environment-specific behavior without global configuration changes

### Feature Evaluation
- Evaluate feature flags for specific users and environments
- Apply targeting rules and rollout percentages during evaluation
- Return final feature value with evaluation metadata

### Audit Logging
- Track all important feature flag operations
- Maintain complete visibility into configuration changes
- Who changed what, when, and why

### Redis Caching
- Cache frequently evaluated feature flags
- Reduce database load during high-frequency evaluations
- Optimize performance for large-scale deployments

### Admin Dashboard
- Dashboard overview with key metrics
- Feature flag management interface
- Environment management
- Targeting configuration
- Rollout controls
- Environment overrides
- Audit visibility
- Data visualization using charts

---

## 🏗️ System Architecture

```
                    ┌──────────────────────────┐
                    │      React Frontend      │
                    │                          │
                    │  Admin Dashboard         │
                    │  Feature Flags           │
                    │  Environments            │
                    │  Targeting               │
                    │  Rollouts                │
                    │  Overrides               │
                    └────────────┬─────────────┘
                                 │
                              REST API
                                 │
                                 ▼
                    ┌──────────────────────────┐
                    │      FastAPI Backend     │
                    │                          │
                    │  Feature Flag API        │
                    │  Evaluation Service      │
                    │  Rollout Service         │
                    │  Targeting Rules         │
                    │  Environment Management  │
                    │  Audit Logging           │
                    └───────┬─────────┬────────┘
                            │         │
                    ┌───────▼───┐ ┌───▼───────┐
                    │ PostgreSQL│ │   Redis   │
                    │           │ │           │
                    │ Persistent│ │ Evaluation│
                    │ Data      │ │ Cache     │
                    └───────────┘ └───────────┘
```

---

## 🛠️ Technology Stack

### Frontend
| Component | Technology |
| :--- | :--- |
| **Library** | React.js 18+ |
| **Build Tool** | Vite |
| **Styling** | Tailwind CSS |
| **Routing** | React Router DOM |
| **HTTP Client** | Axios |
| **State Management** | TanStack React Query |
| **Charts** | Recharts |
| **Icons** | React Icons |

### Backend
| Component | Technology |
| :--- | :--- |
| **Runtime** | Python 3.10+ |
| **Framework** | FastAPI |
| **Data Validation** | Pydantic |
| **ORM** | SQLAlchemy |
| **Migrations** | Alembic |
| **Database** | PostgreSQL |
| **Cache** | Redis |

### Development Tools
| Tool | Purpose |
| :--- | :--- |
| **Git** | Version control |
| **GitHub** | Repository hosting |
| **VS Code** | IDE |
| **Postman** | API testing |
| **Uvicorn** | ASGI server |

---

## 📁 Project Structure

```
Application-Feature-Planning-and-Release-Governance-System/
│
├── backend/
│   ├── app/
│   │   ├── api/              # API routes and endpoints
│   │   ├── models/           # SQLAlchemy database models
│   │   ├── repositories/     # Data access layer
│   │   ├── schemas/          # Pydantic schemas (request/response)
│   │   ├── services/         # Business logic services
│   │   └── main.py           # FastAPI application entry point
│   │
│   ├── alembic/              # Database migration scripts
│   ├── requirements.txt      # Python dependencies
│   └── .env                  # Environment variables
│
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable React components
│   │   ├── pages/            # Application pages
│   │   ├── services/         # API service calls
│   │   ├── hooks/            # Custom React hooks
│   │   └── ...               # Additional frontend source
│   │
│   ├── package.json          # Node.js dependencies
│   └── .env                  # Environment variables
│
└── README.md
```

---

## 🗄️ Database Design

The application uses **PostgreSQL** for persistent feature-management data.

### Core Tables

| Table | Purpose |
| :--- | :--- |
| `environments` | Stores application environments (development, staging, production) |
| `feature_flags` | Stores feature flag definitions with metadata |
| `flag_versions` | Maintains configuration version history |
| `targeting_rules` | Stores user and group targeting rules |
| `user_group_memberships` | Associates users with targeting groups |
| `feature_flag_overrides` | Stores environment-specific overrides |
| `audit_log` | Tracks important configuration changes |

### Feature Flag Schema

| Field | Description |
| :--- | :--- |
| `key` | Unique identifier for the flag |
| `name` | Human-readable name |
| `description` | Detailed description of the feature |
| `type` | Flag type (boolean, string, number, JSON) |
| `default_value` | Default value when flag is disabled |
| `enabled` | Global enabled/disabled status |
| `owner_team` | Team responsible for the feature |
| `environment_id` | Associated environment |
| `rollout_percentage` | Percentage rollout (0-100) |

---

## 🎯 Feature Evaluation Flow

Feature evaluation determines whether a specific user should receive a feature.

```
Evaluation Request
       │
       ▼
Find Feature Flag
       │
       ▼
Check Environment
       │
       ▼
Check User Targeting
       │
       ├── Targeted → Enable/Override
       │
       ▼
Check Environment Override
       │
       ▼
Check Percentage Rollout
       │
       ▼
Return Final Evaluation
```

### Example Evaluation Request

```json
{
  "user_id": "user123",
  "flag_key": "new_dashboard",
  "environment": "production"
}
```

### Example Evaluation Response

```json
{
  "flag_key": "new_dashboard",
  "enabled": true,
  "value": true,
  "source": "rollout",
  "rollout_percentage": 25
}
```

---

## 📊 Deterministic Percentage Rollout

The rollout system uses a deterministic hash based on user ID and feature flag key.

```
hash(user_id + flag_key)
        ↓
Convert to rollout bucket (0-99)
        ↓
Compare with rollout percentage
        ↓
Enable / Disable
```

### Example

With a rollout percentage of **25%**:
- Users are deterministically assigned to buckets 0-99
- Users in buckets 0-24 receive the feature
- Users in buckets 25-99 do not receive the feature
- The same user always gets the same result for the same flag

This ensures **consistent user experience** and avoids random behavior between requests.

---

## 👥 Targeting Rules

The platform supports flexible targeting for controlled releases.

### User Targeting (Whitelist)

Specific users can be whitelisted:
```
user_101
user_205
user_309
user_412
```

### Group Targeting

Features can be targeted to groups:
```
premium_plan
beta_users
internal_team
early_adopters
```

### Bulk Targeting

Multiple users can be added to a targeting rule in a single operation, making it efficient to onboard test users.

---

## 🌍 Environment Overrides

Global feature flag configurations can be overridden for specific environments.

### Example

```
Feature: new_payment_flow

Production:  Enabled  (10% rollout)
Staging:     Enabled  (100% rollout)
Development: Disabled (testing in progress)
```

This allows teams to test features in controlled environments before releasing to production.

---

## ⚡ Redis Caching

Redis caches frequently evaluated feature flags to reduce database load.

```
Client
  │
  ▼
Evaluation API
  │
  ▼
Redis Cache
  │
  ├── Cache Hit → Return Result (Fast)
  │
  └── Cache Miss
          │
          ▼
      PostgreSQL
          │
          ▼
      Evaluate Flag
          │
          ▼
      Store in Redis
          │
          ▼
      Return Result
```

**Benefits:**
- Reduced database queries
- Lower latency for frequent evaluations
- Improved scalability

---

## 🔐 API Capabilities

The backend exposes REST APIs for all feature management operations:

| Category | Operations |
| :--- | :--- |
| **Environments** | Create, read, update, delete |
| **Feature Flags** | CRUD operations, toggle status |
| **Flag Evaluation** | Evaluate for user and environment |
| **Rollouts** | Configure percentage rollouts |
| **User Targeting** | Whitelist individual users |
| **Group Targeting** | Target user groups |
| **Bulk Targeting** | Add multiple users at once |
| **Overrides** | Environment-specific configurations |
| **Audit** | View change history |

### Interactive API Documentation

During development, FastAPI provides interactive API docs:
```
http://127.0.0.1:8000/docs
```

---

## 💻 Local Development

### Prerequisites

Install the following tools:

- Python 3.10+
- Node.js 18+
- PostgreSQL
- Redis
- Git

### Backend Setup

1. **Navigate to backend:**
```bash
cd backend
```

2. **Create virtual environment:**
```bash
python -m venv venv
```

3. **Activate virtual environment:**
- **Windows:**
```bash
venv\Scripts\activate
```
- **Mac/Linux:**
```bash
source venv/bin/activate
```

4. **Install dependencies:**
```bash
pip install -r requirements.txt
```

5. **Create `.env` file:**
```env
DATABASE_URL=postgresql://username:password@localhost:5432/feature_governance
REDIS_URL=redis://localhost:6379
```

6. **Run database migrations:**
```bash
alembic upgrade head
```

7. **Start the backend server:**
```bash
uvicorn app.main:app --reload
```

Backend available at: `http://127.0.0.1:8000`
API docs available at: `http://127.0.0.1:8000/docs`

### Frontend Setup

1. **Navigate to frontend:**
```bash
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create `.env` file:**
```env
VITE_API_BASE_URL=http://localhost:8000
```

4. **Start the development server:**
```bash
npm run dev
```

Frontend available at: `http://localhost:5173`

---

## 🔄 Database Migrations

### Create a Migration
After changing SQLAlchemy models:
```bash
alembic revision --autogenerate -m "describe your changes"
```

### Apply Migrations
```bash
alembic upgrade head
```

### Rollback Last Migration
```bash
alembic downgrade -1
```

---

## 🧪 Testing

### API Testing Options

1. **FastAPI Swagger UI:**
```
http://127.0.0.1:8000/docs
```

2. **Postman:**
- Import API collection
- Test endpoints interactively

3. **Frontend Integration:**
- Use the admin dashboard to test full workflows

### Example Test Flow

```
Create Environment
       ↓
Create Feature Flag
       ↓
Configure Rollout (25%)
       ↓
Add Targeting Rules
       ↓
Evaluate Feature for User
       ↓
Verify Evaluation Result
```

---

## 📌 Example Use Case

### Scenario: New Payment Flow Release

A development team creates a new payment feature and wants to release it safely:

1. **Create feature flag:**
```
Feature Key: new_payment_flow
Type: boolean
Default Value: false
```

2. **Configure production rollout:**
```
Environment: production
Rollout Percentage: 10%
```

3. **Target early users:**
```
Target Group: premium_plan
```

4. **Gradually increase rollout:**
```
10% → 25% → 50% → 100%
```

5. **Monitor and validate**
- Check audit logs for changes
- Verify targeting rules are working
- Gradually roll out to all users

### Benefits Achieved
- ✅ No code redeployment required
- ✅ Controlled, measurable rollout
- ✅ Early feedback from targeted users
- ✅ Instant rollback capability
- ✅ Full audit trail of changes

---

## 🔒 Security Considerations

### Environment Variables
Sensitive configuration must be stored in environment variables:
- Database passwords
- Redis credentials
- Secret keys
- API keys

### Git Protection
Never commit sensitive information to version control:
```gitignore
.env
venv/
__pycache__/
node_modules/
dist/
*.pyc
```

### Best Practices
- Use HTTPS in production
- Implement role-based access control
- Regularly rotate secrets
- Monitor audit logs for suspicious activity
- Keep dependencies updated


## 📈 Future Roadmap

- [ ] Role-based admin access with permissions
- [ ] Advanced targeting expressions (AND/OR logic)
- [ ] Scheduled feature releases
- [ ] Feature dependency management
- [ ] Automatic rollback on failure metrics
- [ ] Release approval workflows
- [ ] Real-time rollout monitoring and alerts
- [ ] Advanced audit history with search/filter
- [ ] Team and organization management
- [ ] Feature usage analytics and insights
- [ ] CI/CD pipeline integration
- [ ] Webhooks for configuration changes
- [ ] Import/export feature configurations
- [ ] A/B testing capabilities

---

## 🤝 Contributing

Contributions are welcome! Follow these steps:

1. **Fork** the repository
2. **Create a feature branch:**
```bash
git checkout -b feature/amazing-feature
```
3. **Commit your changes:**
```bash
git commit -m 'Add some amazing feature'
```
4. **Push to the branch:**
```bash
git push origin feature/amazing-feature
```
5. **Open a Pull Request**

### Development Guidelines
- Write clean, readable code
- Follow existing code style
- Add comments where necessary
- Update documentation for changes
- Write tests for new features

---

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.

---

## 🙏 Acknowledgements

**Frontend:**
- [React](https://reactjs.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [TanStack Query](https://tanstack.com/query)
- [Recharts](https://recharts.org/)

**Backend:**
- [FastAPI](https://fastapi.tiangolo.com/)
- [SQLAlchemy](https://www.sqlalchemy.org/)
- [Alembic](https://alembic.sqlalchemy.org/)
- [PostgreSQL](https://www.postgresql.org/)
- [Redis](https://redis.io/)


*Built as a full-stack feature planning, feature flag management, and release governance platform.*