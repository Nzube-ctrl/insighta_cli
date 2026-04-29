# Insighta CLI

A globally installable command-line tool for interacting with the Insighta Labs+ platform.

## Prerequisites

- Node.js 20+
- An Insighta Labs+ backend running (local or deployed)

## Installation

```bash
# Clone the repo
git clone https://github.com/your-username/insighta-cli.git
cd insighta-cli

# Install dependencies
npm install

# Build
npm run build

# Install globally
npm install -g .
```

After installation, the `insighta` command is available from any directory.

## Configuration

Create a `.env` file in the project root:
INSIGHTA_API_URL=https://your-live-backend-url.com

For local development:
INSIGHTA_API_URL=http://localhost:8000

## Authentication

Credentials are stored at `~/.insighta/credentials.json` after login. This file contains your access token, refresh token, and username. Never share this file.

Tokens are managed automatically:
- Access token expires in 3 minutes
- Refresh token expires in 5 minutes
- CLI auto-refreshes the access token when it expires
- If the refresh token also expires, you will be prompted to log in again

## Commands

### Auth

**Login with GitHub:**
```bash
insighta login
```
Opens your browser to GitHub OAuth. After authenticating, credentials are saved locally.

**Logout:**
```bash
insighta logout
```
Revokes your session server-side and clears local credentials.

**Show current user:**
```bash
insighta whoami
```

---

### Profiles

**List all profiles:**
```bash
insighta profiles list
```

**With filters:**
```bash
insighta profiles list --gender male
insighta profiles list --country NG
insighta profiles list --age-group adult
insighta profiles list --min-age 25 --max-age 40
insighta profiles list --gender female --country NG --age-group adult
```

**With sorting:**
```bash
insighta profiles list --sort-by age --order desc
insighta profiles list --sort-by created_at --order asc
```

**With pagination:**
```bash
insighta profiles list --page 2 --limit 20
```

**Combined:**
```bash
insighta profiles list --gender male --country NG --sort-by age --order desc --page 1 --limit 10
```

**Get a single profile by ID:**
```bash
insighta profiles get <id>
```

Example:
```bash
insighta profiles get 01960000-0000-7000-8000-000000000002
```

**Natural language search:**
```bash
insighta profiles search "young males from nigeria"
insighta profiles search "senior females from japan"
insighta profiles search "adults from brazil"
```

With pagination:
```bash
insighta profiles search "young males from nigeria" --page 1 --limit 5
```

**Create a profile (admin only):**
```bash
insighta profiles create --name "Harriet Tubman"
```

**Export profiles as CSV:**
```bash
insighta profiles export --format csv
```

With filters:
```bash
insighta profiles export --format csv --gender male
insighta profiles export --format csv --country NG
```

The CSV file is saved to your current working directory as `profiles_<timestamp>.csv`.

---

## Token Handling

The CLI manages token lifecycle automatically:

1. On every request, the stored access token is sent in the `Authorization` header
2. If the server returns `401`, the CLI attempts to refresh using the stored refresh token
3. If refresh succeeds, the new token pair is saved and the original request is retried
4. If refresh fails (token expired or revoked), local credentials are cleared and you are prompted to run `insighta login` again

## Role Enforcement

- **Admin** users can run all commands including `profiles create`
- **Analyst** users can run all read commands (`list`, `get`, `search`, `export`) but will receive a `403 Forbidden` error on `profiles create`

## Error Handling

| Situation | CLI Response |
|-----------|-------------|
| Not logged in | `Not logged in. Run: insighta login` |
| Token expired | Auto-refreshes silently |
| Refresh token expired | `Session expired. Please run: insighta login` |
| Admin-only route as analyst | `Error: Insufficient permissions` |
| Server unreachable | `Error: Request failed` |

## Development

```bash
# Run without building
npm run dev -- profiles list

# Build
npm run build

# Install globally from local build
npm install -g .
```
