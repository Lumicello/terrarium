# Terrarium Git Platform Provider - Deployment

## Quick Start

The Git Platform provider (GitHub-style interface) is now running on the tailnet:

- **Frontend**: http://100.103.135.11:3002
- **Backend API**: http://100.103.135.11:3001

## Management

### Start Services
```bash
cd ~/.openclaw/workspace-tanwa/terrarium
./start-git-platform.sh
```

### Stop Services
```bash
cd ~/.openclaw/workspace-tanwa/terrarium
./stop-git-platform.sh
```

### Check Status
```bash
# Check if services are running
lsof -i :3001 -i :3002

# Health check
curl http://100.103.135.11:3001/health
```

## Architecture

```
Frontend (React + Vite + Primer)
    ↓ (http://100.103.135.11:3002)
    ↓
Backend (Express + SQLite)
    ↓ (http://100.103.135.11:3001)
    ↓
Database (SQLite)
    └─ providers/git-platform/state/git-platform.db
```

## API Endpoints

### Public
- `GET /health` - Health check
- `POST /api/signup` - Create account (returns verification code for testing)
- `POST /api/verify` - Verify email with code
- `POST /api/login` - Login

### Authenticated (requires Bearer token)
- `GET /api/user` - Get current user
- `GET /api/user/keys` - List SSH keys
- `POST /api/user/keys` - Add SSH key
- `DELETE /api/user/keys/:keyId` - Delete SSH key
- `GET /api/repositories` - List repositories
- `POST /api/repositories` - Create repository

### Testing
- `POST /api/test/reset` - Reset database

## Access from Tailnet

Any device on the tailnet can access:
- Frontend: http://100.103.135.11:3002
- Backend: http://100.103.135.11:3001

## Database Location

SQLite database: `~/.openclaw/workspace-tanwa/terrarium/providers/git-platform/state/git-platform.db`

## Process Management

PIDs stored in:
- `/tmp/terrarium-git-platform-backend.pid`
- `/tmp/terrarium-git-platform-frontend.pid`

## Next Steps

1. **Test signup flow**: Visit http://100.103.135.11:3002 and create account
2. **Browser automation**: Point Playwright/OpenClaw browser tool at the frontend
3. **Extend scenarios**: Add more Git Platform-like features (issues, PRs, etc.)
4. **Productionize**: Convert to systemd service or Docker Compose for auto-restart

## Docker Deployment (Alternative)

If you prefer Docker:

```bash
cd ~/.openclaw/workspace-tanwa/terrarium
docker-compose up -d
```

This will start both services with auto-restart on boot.
