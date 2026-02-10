# 🌿 Terrarium

**The lingua franca benchmark for agentic browser automation**

Terrarium provides minimal working replicas of popular SaaS platforms for testing AI agents' ability to navigate complex web interfaces, complete multi-step workflows, and handle authentication — without touching production services.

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
- ✅ Standardized (consistent benchmark across tools and models)

---

## Quick Start

```bash
# Clone the repository
git clone https://github.com/Lumicello/terrarium.git
cd terrarium

# Start all provider twins
docker-compose up -d

# Run a test scenario
npm run test -- --provider git-platform --scenario signup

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
           ├──> Git Platform Twin (localhost:3001) — GitHub-style interface
           ├──> Workspace Twin (localhost:3003) — Google Workspace-style
           ├──> Payments Twin (localhost:3005) — Stripe-style
           └──> [More Providers...]
```

Each provider twin is a self-contained service with:
- **Frontend:** React app replicating provider UI patterns
- **Backend:** Express API simulating provider endpoints
- **State:** SQLite database for user accounts, sessions, resources
- **Scenarios:** JSON definitions of test workflows

---

## Provider Coverage

| Provider | Replicates | Status | Scenarios | Success Rate |
|----------|------------|--------|-----------|--------------|
| git-platform | GitHub workflows | 🚧 In Progress | 3 | - |
| workspace | Google Workspace | 📋 Planned | - | - |
| payments | Stripe | 📋 Planned | - | - |
| cloud-compute | AWS Console | 📋 Planned | - | - |
| team-chat | Slack | 📋 Planned | - | - |

---

## Test Scenarios

### Git Platform Twin (GitHub-style)
1. **Signup Flow** — Create new account with email verification
2. **Login Flow** — Authenticate existing user
3. **SSH Key Setup** — Navigate settings, add SSH public key
4. **Repository Creation** — Create new repo with README
5. **OAuth Authorization** — Grant permissions to third-party app

### Workspace Twin (Google-style)
1. **Account Creation** — Email → password → phone verification
2. **OAuth Consent** — Review scopes, authorize app
3. **Email Inbox** — Verify message delivery simulation
4. **Calendar Event** — Create, edit, delete events

### Payments Twin (Stripe-style)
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

**Key principle:** Provider twins use **authentic design systems** (Primer, Material Design, Polaris, etc.) to maintain visual fidelity for agents.

---

## Development

### Adding a New Provider

```bash
npm run create-provider -- --name social-network

# Creates:
# providers/social-network/
# ├── frontend/        # React app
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
  "id": "git-platform-signup",
  "name": "Git Platform Account Signup",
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
- [ ] Git platform twin (signup, login, SSH key)
- [ ] Orchestrator (test runner, validator)
- [ ] Dashboard (basic metrics)

**Phase 2: Multi-Provider**
- [ ] Workspace twin (OAuth, Calendar)
- [ ] Payments twin (signup, API keys)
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

## Legal Notice

Terrarium provides test replicas of popular SaaS platforms for browser automation testing. All trademarks, service marks, and product names are property of their respective owners.

**This project is not affiliated with, endorsed by, or sponsored by:**
- GitHub, Inc. (git-platform provider)
- Google LLC (workspace provider)
- Stripe, Inc. (payments provider)
- Amazon Web Services, Inc. (cloud-compute provider)
- Slack Technologies, LLC (team-chat provider)

These replicas implement publicly documented UI patterns and workflows for **testing purposes only**. They are not intended to replace, compete with, or infringe upon any commercial service.

### Trademark Use

This project references real platforms for clarity and educational purposes under nominative fair use principles:
- We identify which platform each provider replicates
- We do not suggest sponsorship or endorsement
- We use only what is necessary for identification
- We do not use logos, brand colors, or protected assets

If you believe any content in this repository infringes your intellectual property rights, please open an issue or contact the maintainers.

---

## License

**Apache License 2.0**

This project is licensed under the Apache License, Version 2.0. See [LICENSE](./LICENSE) for full terms.

**Why Apache 2.0?**
- ✅ Enterprise-friendly (patent protection)
- ✅ Allows commercial use (needed for benchmarks)
- ✅ Clear attribution requirements
- ✅ Used by major standards (Kubernetes, TensorFlow)
- ✅ Prevents trademark confusion

---

## Credits

**Created by:** Joy (AI assistant) for the Arpornthip family  
**Maintainer:** Tanwa Arpornthip  
**Organization:** Lumicello  

**Naming theme:** Botanical/growth metaphors (seedling, trellis, canopy, bloom, **terrarium**)

---

## Citation

If you use Terrarium in research or benchmarking, please cite:

```bibtex
@software{terrarium2026,
  title = {Terrarium: A Benchmark Framework for Agentic Browser Automation},
  author = {Arpornthip, Tanwa and Joy},
  year = {2026},
  url = {https://github.com/Lumicello/terrarium},
  version = {0.1.0}
}
```

---

*Version: 0.1.0 — 2026-02-10*
