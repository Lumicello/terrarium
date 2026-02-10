# Terrarium Providers

Overview of all provider twins in Terrarium.

## Active Providers

### git-platform (GitHub-style)

**Replicates**: GitHub  
**Status**: ✅ Working  
**Ports**: 3001 (backend), 3002 (frontend)

**Features**:
- Account signup with email verification
- Login with session management
- SSH key management
- Repository creation
- OAuth authorization (planned)

**Start**: `./start-git-platform.sh`  
**Stop**: `./stop-git-platform.sh`  
**URL**: http://100.103.135.11:3002

---

### workspace (Google Workspace-style)

**Replicates**: Google Workspace  
**Status**: 🚧 In Progress  
**Ports**: 3003 (backend), 3004 (frontend)

**Features**:
- Account signup with email verification
- Login with session management
- OAuth consent flow (planned)
- Gmail inbox simulation (planned)
- Calendar events (planned)

**Start**: `./start-workspace.sh`  
**Stop**: `./stop-workspace.sh`  
**URL**: http://100.103.135.11:3004

---

### payments (Stripe-style)

**Replicates**: Stripe  
**Status**: 🚧 In Progress  
**Ports**: 3005 (backend), 3006 (frontend)

**Features**:
- Account signup with email verification
- Login with session management
- API key generation (test/live)
- Webhook configuration (planned)
- Payment simulation (planned)

**Start**: `./start-payments.sh`  
**Stop**: `./stop-payments.sh`  
**URL**: http://100.103.135.11:3006

---

## Port Allocation

| Provider | Backend | Frontend | Tailnet Access |
|----------|---------|----------|----------------|
| git-platform | 3001 | 3002 | 100.103.135.11 |
| workspace | 3003 | 3004 | 100.103.135.11 |
| payments | 3005 | 3006 | 100.103.135.11 |

**Pattern**: Odd ports = backend, Even ports = frontend

---

## Agent Recognition

All providers include meta tags for agent/browser recognition:

```html
<meta name="terrarium:replicates" content="GitHub" />
<meta name="terrarium:provider" content="git-platform" />
<meta name="terrarium:version" content="0.1.0" />
```

Agents can parse these to understand what platform they're testing.

---

## Trademark Compliance

Each provider:
- ✅ Uses generic folder names (git-platform, workspace, payments)
- ✅ Includes footer disclaimer ("Not affiliated with...")
- ✅ States what platform it replicates in meta tags
- ✅ Uses authentic design systems (Primer, Material Design, Stripe design)
- ❌ No logos, brand names in code, or protected assets

See [NOTICE](./NOTICE) for full trademark attribution.

---

## Planned Providers

- **cloud-compute** (AWS Console-style)
- **team-chat** (Slack-style)
- **issue-tracker** (Jira-style)
- **crm** (Salesforce-style)
- **code-host** (GitLab-style)

---

## Adding a New Provider

See [docs/adding-providers.md](./docs/adding-providers.md) for detailed guide.

Quick steps:
1. Create directory: `providers/<name>/{backend,frontend,state,scenarios}`
2. Copy structure from existing provider
3. Implement backend schema and routes
4. Create frontend with meta tags + footer
5. Add start/stop scripts
6. Update this file

---

*Last updated: 2026-02-11*
