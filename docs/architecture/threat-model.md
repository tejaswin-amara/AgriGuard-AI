# Threat Model

> This is a prototype threat model, not a security certification.

## Assets

- Farm records and coordinates.
- Soil readings and synthetic model outputs.
- Uploaded crop images during in-memory request validation (no object store is currently provisioned in Compose).
- Advisory records and retrieved corpus text.
- Optional API key (`API_KEY` / `AGRIGUARD_API_KEY`).
- Optional Hugging Face Inference token (`HF_API_TOKEN`).
- IBM watsonx.ai credentials.
- PostgreSQL credentials.
- RAG/vector-store contents.

## Threats and mitigations

| Threat | Current mitigation | Remaining gap |
|---|---|---|
| Malicious/oversized image upload | Pillow MIME allow-list + 10 MB API limit + Nginx `11m` body limit | Deeper malware/content scanning and durable isolated storage |
| Secret leakage | `.gitignore`, Gitleaks pre-commit/CI, `X-Request-ID` structured JSON logs omit secrets/tokens/image bytes | No integrated production secret manager |
| External API failure | Provider cache, health/readiness probes (`/ready`), partial aggregation, clean HF inference fallback (`is_fallback: true`) | Prototype fallbacks can return synthetic values |
| RAG prompt injection | Granite prompt treats retrieved text as passive reference | Retrieval corpus still needs stronger source governance |
| Unsupported advisory generation | No-evidence boundary | Corpus is currently an 8-document demo set |
| CORS & browser header misuse | Explicit configured CORS defaults (wildcard rejected with credentials) + FastAPI/Nginx security headers (`nosniff`, `DENY`, `Referrer-Policy`, `no-store`) | Production origin allow-list and CSP must be reviewed per host |
| Container privilege escalation | Non-root `appuser` backend container + `@sha256:` digest-pinned base images + Compose healthchecks | Production orchestrator policies (read-only rootfs, seccomp, network policies) not provisioned |
| Dependency vulnerabilities | Trivy CI scan + Bandit + Dependabot + SHA-pinned workflows (no `torch` in backend container) | Ongoing triage/remediation remains an engineering responsibility |
| Unauthorized API access | Opt-in shared `X-API-Key` (`hmac.compare_digest`) on `/api/v1/*` (disabled by default for local dev) | Multi-user accounts, sessions, and RBAC not implemented; browser frontend does not embed API keys |
| Abuse/rate exhaustion | Configurable per-IP sliding-window rate limiting (`RATE_LIMIT_PER_MINUTE`, default `0`, `60` in `docker-compose.prod.yml`) returning `429` + `Retry-After` | In-memory per-process state; distributed Redis-backed rate limiting not provisioned |
| Observability / auditability | Outermost `X-Request-ID` header sanitization/propagation + structured JSON request logging (`agriguard.request`) | Centralized log aggregation / SIEM not provisioned |
| Model misuse | Explicit demo/synthetic limitation fields (`is_field_validated: false`) | UI/API consumers can still ignore warnings |

## Prototype data-integrity concerns

The current source still contains deterministic fallbacks in several provider paths and in disease/soil inference. These must be treated as synthetic prototype values and not as observational truth.

## High-priority production work

Multi-user authentication and RBAC, Redis-backed distributed rate limiting, removal or strict gating of synthetic provider fallbacks, field-validated ML models, secure secret management, durable upload storage with malware scanning, centralized log aggregation, and TLS termination.
