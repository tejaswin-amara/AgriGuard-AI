# Security Policy

## Project status

AgriGuard AI is a public student/project prototype. There are no published production releases at the time of this policy revision.

## Reporting a vulnerability

Do not open a public GitHub issue for a security-sensitive vulnerability.

Use GitHub's private vulnerability reporting when available, or contact the project maintainer through the private contact channel configured for the repository.

Include:

- affected file or endpoint;
- reproduction steps;
- expected and observed behavior;
- potential impact;
- any suggested mitigation.

Do not include real credentials in a report.

## Current security controls

The repository currently includes:

- opt-in `X-API-Key` authentication (`API_KEY` / `AGRIGUARD_API_KEY`, constant-time `hmac.compare_digest` verification) on `/api/v1/*` routes (excluding `/health` and `/api/v1/health`), disabled by default (`API_KEY=""`) for local development;
- configurable per-IP sliding-window rate limiting (`RATE_LIMIT_PER_MINUTE`, disabled by default at `0` for local dev/CI; returns `429` with `Retry-After` and `X-RateLimit-*` headers when enabled, exempting `/health` and `/api/v1/health`);
- HTTP security response headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Cache-Control: no-store` on `/api/v1/*` responses) in FastAPI and Nginx;
- explicit default CORS origins with wildcard (`*`) rejection when `allow_credentials=True`;
- non-root backend container execution (`appuser`) and Docker Compose healthchecks;
- image MIME-type validation and 10 MB image-size validation;
- Pydantic input constraints;
- Gitleaks pre-commit/CI scanning and Trivy repository/image scanning;
- Dependabot configuration;
- provenance and limitation metadata;
- prompt-boundary wording for retrieved RAG text.

## Current security gaps

The current application does **not** yet implement:

- multi-user accounts, sessions, or role-based authorization (auth is a single shared opt-in API key);
- distributed/Redis-backed rate limiting across multiple backend replicas;
- production secret-manager integration;
- upload malware/content scanning;
- comprehensive audit logging;
- hardened production TLS/deployment configuration.

The farm model currently stores resolved latitude/longitude because location is used to retrieve environmental context. Therefore documentation should not claim that the application collects “no precise GPS” data.

Local Compose credentials are development defaults only and must not be reused in production. No object-storage service is currently provisioned in Docker Compose.

## Secret handling

Use `.env` for local development and keep it untracked.

Never commit:

- API keys (`API_KEY` / `AGRIGUARD_API_KEY`);
- Hugging Face tokens (`HF_API_TOKEN`);
- IBM watsonx.ai API keys;
- database passwords;
- private tokens;
- credential-bearing logs.

Gitleaks should be run before pushing changes.
