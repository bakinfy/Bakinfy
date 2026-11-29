# 58 — Architecture Security and Risk Review

> Status: Phase 03.1 architecture-level threat review. Documented mitigations are not proof that the architecture is secure; validation is required.

## 1. Risk register

| ID | Scenario | Likelihood | Impact | Existing mitigation | Additional mitigation | Owner | Residual | Approval/validation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R-01 | Cross-subdomain session leakage | Low | High | Host-only cookies, audience tokens, no blanket cookie | Cookie/CORS tests; no token in URL | Security/eng | Low after test | Founder approve IdP ADR |
| R-02 | Admin privilege escalation | Low | Critical | Separate audience, backend permission checks, MFA planned | Final role matrix, step-up policy, audit | Founder/eng | Medium until matrix | Category C |
| R-03 | IDOR on orders/quotes | Medium | High | Owner/business scope, capability verification | Tenant-scoped integration tests | Eng | Low after tests | — |
| R-04 | B2B price leakage | Medium | High | Server pricing, channel cache separation | Public response contract tests | Eng | Low after tests | — |
| R-05 | Client price tampering | High | High | Server-authoritative resolver | Reject client amounts in schemas | Eng | Low | — |
| R-06 | Guest capability theft/replay | Medium | High | Hash, expiry, revocation, verification | Rate limits and anomaly alerts | Security | Medium | Category D |
| R-07 | CSRF/CORS misconfiguration | Medium | High | CSRF tokens, SameSite, exact origins | Automated header/origin tests | Eng | Low | — |
| R-08 | Webhook replay/out-of-order | High | High | Signature, event ID, state machine | Reconciliation and alerting | Eng | Low after tests | Razorpay sandbox |
| R-09 | Duplicate payment processing | Medium | Critical | Idempotency keys, attempt ledger | Reconciliation drift alerts | Eng | Low after tests | Razorpay sandbox |
| R-10 | File upload abuse | Medium | High | Signed uploads, type/size limits, private buckets | Malware scanning if available | Eng | Medium | Storage account test |
| R-11 | Private document exposure | Low | Critical | Private bucket, signed GET | Bucket policy tests | Security | Low after test | Category D |
| R-12 | DB connection exhaustion | Medium | High | Pooled URL, bounded job concurrency | Pool alerts and load test | Eng | Medium | Category D |
| R-13 | Background job duplication | Medium | Medium | Leases, SKIP LOCKED, idempotency | Dead-job alerts | Eng | Low after test | Runtime validation |
| R-14 | Secret exposure in frontend bundle | Low | Critical | No NEXT_PUBLIC secrets, server-only packages | Bundle scan in CI | Eng | Low | — |
| R-15 | Excessive PII in logs | Medium | High | Redaction rules, safe audit diff | Log review and scanner | Security | Medium | — |
| R-16 | Supply-chain compromise | Medium | High | Lockfile, strict package manager, audits | Dependency review, pinning | Eng | Medium | — |
| R-17 | Provider outage (Razorpay/IdP/hosting) | Medium | High | No false success; clear degradation states | Backup provider assessment | Founder/eng | Medium | Category D |
| R-18 | Regional failure/data loss | Low | Critical | Managed backups/PITR | Restore drill, region review | Founder/eng | Medium | Category D |

## 2. Highest-priority controls

1. Server-authoritative pricing and permissions.
2. Host-scoped sessions and audience checks.
3. Idempotent payment/webhook processing.
4. Private/public storage separation.
5. Durable job leases and idempotency.
6. Secret/PII redaction in logs.
7. Restore drill before launch.

## 3. Residual-risk statement

The architecture reduces risk but does not establish security by documentation. Production readiness requires implementation tests, provider validation and founder decisions on unresolved policies (role matrix, session lifetimes, MFA, retention, refunds). No critical/high residual risk may remain before launch.
