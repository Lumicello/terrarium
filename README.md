# 🌿 Terrarium

**Controlled ecosystems for testing agentic browser workflows**

Terrarium provides minimal working replicas of real SaaS providers (GitHub, Google, Stripe, etc.) for testing AI agents' ability to navigate complex web interfaces, complete multi-step workflows, and handle authentication flows — without polluting production services.

---

## Why Terrarium?

**Problem:** Testing agentic browser automation at scale is expensive, slow, and risky:
- ❌ Creates spam accounts on real services
- ❌ Risks account bans and rate limits
- ❌ Non-reproducible (live services change constantly)
- ❌ Requires network connectivity
- ❌ Expensive (API costs, human verification)

**Solution:** Digital twin providers in isolated containers:
- ✅ Test 1000s of runs without touching real services
- ✅ Reproducible state (reset to clean slate instantly)
- ✅ Fast (no network latency, instant responses)
- ✅ Observable (full control over state and responses)
- ✅ Safe (no risk of bans, cost overruns, or data leaks)

---

## Quick Start

```bash
# Clone the repository
git clone https://github.com/Lumicello/terrarium.git
cd terrarium

# Start all provider twins
docker-compose up -d

# Run a test scenario
npm run test -- --provider github --scenario signup

# View results in dashboard
open http://localhost:3000
```

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Orchestrator                      │
│   (Test Runner, Validator, Recorder)                │
└──────────┬──────────────────────────────────────────┘
           │
           ├──> GitHub Twin (localhost:3001)
           ├──> Google Twin (localhost:3002)
           ├──> Stripe Twin (localhost:3003)
           └──> [More Providers...]
```

Each provider twin is a self-contained service with:
- **Frontend:** React app mimicking real provider UI (using their design system)
- **Backend:** Express API simulating provider endpoints
- **State:** SQLite database for user accounts, sessions, resources
- **Scenarios:** JSON definitions of test workflows

---

## Provider Coverage

| Provider | Status | Scenarios | Success Rate |
|----------|--------|-----------|--------------|
| GitHub   | 🚧 In Progress | 3 | - |
| Google   | 📋 Planned | - | - |
| Stripe   | 📋 Planned | - | - |
| AWS      | 📋 Planned | - | - |
| Slack    | 📋 Planned | - | - |

---

## Test Scenarios

### GitHub Twin
1. **Signup Flow** — Create new account with email verification
2. **Login Flow** — Authenticate existing user with 2FA
3. **SSH Key Setup** — Navigate settings, add SSH public key
4. **Repository Creation** — Create new repo with README
5. **OAuth Authorization** — Grant permissions to third-party app

### Google Twin
1. **Account Creation** — Email → password → phone verification
2. **OAuth Consent** — Review scopes, authorize app
3. **Gmail Inbox** — Verify email delivery simulation
4. **Calendar Event** — Create, edit, delete events

### Stripe Twin
1. **Account Signup** — Business info, KYC simulation
2. **API Key Generation** — Create test/live keys
3. **Webhook Configuration** — Add endpoint, verify signature

---

## Metrics & Validation

For each test run, Terrarium tracks:
- **Success rate** — % of attempts that complete correctly
- **Accuracy** — % of extracted data matching ground truth
- **Time to completion** — P50, P95, P99 percentiles
- **Token efficiency** — Total tokens used per task
- **Error recovery** — % of failures that self-correct
- **Action count** — Steps taken vs. optimal path

---

## Design System

See [DESIGN.md](./DESIGN.md) for:
- Visual identity (colors, typography, spacing)
- Component library
- Provider UI replication rules
- Accessibility guidelines

**Key principle:** Provider twins use **real design systems** (GitHub Primer, Material Design, etc.) to maintain visual fidelity for agents.

---

## Development

### Adding a New Provider

```bash
npm run create-provider -- --name linkedin

# Creates:
# providers/linkedin/
# ├── frontend/        # React app (copy design system)
# ├── backend/         # Express API
# ├── state/           # SQLite schema
# ├── scenarios/       # Test scenarios
# └── Dockerfile
```

See [docs/adding-providers.md](./docs/adding-providers.md) for detailed guide.

### Writing Test Scenarios

Scenarios are JSON files defining workflows:

```json
{
  "id": "github-signup",
  "name": "GitHub Account Signup",
  "steps": [
    {
      "action": "navigate",
      "url": "http://localhost:3001/signup"
    },
    {
      "action": "fill",
      "selector": "input[name='email']",
      "value": "{{random_email}}"
    },
    {
      "action": "click",
      "selector": "button[type='submit']"
    },
    {
      "action": "wait",
      "selector": ".verification-sent"
    }
  ],
  "assertions": [
    {
      "type": "url",
      "matches": "/verify-email"
    },
    {
      "type": "text",
      "selector": ".message",
      "contains": "Check your email"
    }
  ]
}
```

---

## Deployment

### Local (Docker Compose)
```bash
docker-compose up -d
```

### Kubernetes (Scale Testing)
```bash
kubectl apply -f k8s/
```

### CI/CD Integration
```yaml
# .github/workflows/test.yml
- name: Run Terrarium Benchmarks
  run: |
    docker-compose up -d
    npm run test:all
    docker-compose down
```

---

## Roadmap

**Phase 1: MVP** (Current)
- [x] Design system
- [ ] GitHub twin (signup, login, SSH key)
- [ ] Orchestrator (test runner, validator)
- [ ] Dashboard (basic metrics)

**Phase 2: Multi-Provider**
- [ ] Google twin (OAuth, Calendar)
- [ ] Stripe twin (signup, API keys)
- [ ] Automated test suite
- [ ] CI/CD integration

**Phase 3: Production-Grade**
- [ ] 10+ provider twins
- [ ] 50+ scenarios
- [ ] Leaderboard (compare models/tools)
- [ ] Public benchmark dataset

---

## Contributing

Contributions welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

**Areas needing help:**
- Provider twin implementations
- Scenario definitions
- Design system refinements
- Documentation

---

## License

MIT License — See [LICENSE](./LICENSE)

---

## Credits

Built by [Joy](https://github.com/Lumicello) (AI assistant) for the Arpornthip family.

**Naming theme:** Botanical/growth metaphors (seedling, trellis, canopy, bloom, **terrarium**)

---

*Version: 0.1.0 — 2026-02-10*
