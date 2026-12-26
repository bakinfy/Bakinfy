import { randomBytes, randomUUID } from "node:crypto";
import { z } from "zod";
import { CheckoutDomainError } from "../checkout/checkout.service.js";
import { RuntimePersistenceService } from "../persistence/runtime-persistence.service.js";
import type {
  AdminSessionClaims,
  AdminStaffRole,
} from "./admin-auth.js";
import {
  exportUsedTotpWindows,
  hashPasscode,
  importUsedTotpWindows,
  isHashedPasscode,
  LoginAttemptGuard,
  type LockoutRecord,
  verifyAdminMfaCode,
  verifyPasscode,
} from "./security.utils.js";

function seedStaffPasscode(envVarName: string, devFallback: string): string {
  const configured = process.env[envVarName]?.trim();
  if (configured && configured.length >= 6) {
    return hashPasscode(configured);
  }
  if (process.env.NODE_ENV === "production") {
    return hashPasscode(randomBytes(32).toString("hex"));
  }
  return hashPasscode(devFallback);
}

export type AuditSeverity = "info" | "warning" | "critical";

export interface StaffAccountRecord {
  id: string;
  name: string;
  email: string;
  staffRole: AdminStaffRole;
  passcode: string;
  isActive: boolean;
  tokenVersion?: number;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  severity: AuditSeverity;
  summary: string;
  beforeSummary?: string | null;
  afterSummary?: string | null;
}

export type ArchiveEntityType =
  | "product"
  | "category"
  | "quote"
  | "delivery_area"
  | "outlet"
  | "partner"
  | "partner_order"
  | "stock_log";

export interface ArchiveRecord {
  id: string;
  entityType: ArchiveEntityType;
  entityKey: string;
  title: string;
  deletedByEmail: string;
  deletedByRole: string;
  reason: string;
  deletedAt: string;
  restoredAt: string | null;
  payload: unknown;
}

export interface ApprovalRequestRecord {
  id: string;
  requestedByEmail: string;
  requestedByRole: AdminStaffRole;
  entityType: ArchiveEntityType;
  targetKey: string;
  targetLabel: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  resolvedAt: string | null;
  resolvedByEmail: string | null;
  resolutionNote: string | null;
}

const CreateStaffSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  staffRole: z.enum([
    "owner",
    "kitchen_dispatch",
    "accounts",
    "catalog_content",
  ]),
  passcode: z.string().trim().min(6).max(64),
});

const UpdateStaffSchema = z.object({
  staffRole: z
    .enum(["owner", "kitchen_dispatch", "accounts", "catalog_content"])
    .optional(),
  isActive: z.boolean().optional(),
  passcode: z.string().trim().min(6).max(64).optional(),
});

const CreateApprovalRequestSchema = z.object({
  entityType: z.enum([
    "product",
    "category",
    "quote",
    "delivery_area",
    "outlet",
    "partner",
    "partner_order",
    "stock_log",
  ]),
  targetKey: z.string().trim().min(1).max(160),
  targetLabel: z.string().trim().min(1).max(200),
  reason: z.string().trim().min(4).max(400),
});

const ResolveApprovalRequestSchema = z.object({
  decision: z.enum(["approved", "rejected"]),
  resolutionNote: z.string().trim().max(300).optional(),
});

export class AdminControlService {
  private readonly staffAccounts: StaffAccountRecord[] = [
    {
      id: "staff-owner-01",
      name: "Tanvi (Founder & Owner)",
      email: (process.env.ADMIN_DEMO_EMAIL ?? "admin@bakinfy.com").toLowerCase(),
      staffRole: "owner",
      passcode: seedStaffPasscode("ADMIN_DEMO_PASSCODE", "BakinfyAdmin#2026"),
      isActive: true,
      tokenVersion: 0,
      createdAt: "2026-11-26T08:00:00.000Z",
      lastLoginAt: null,
    },
    {
      id: "staff-kitchen-01",
      name: "Kitchen & Dispatch Manager",
      email: "kitchen@bakinfy.com",
      staffRole: "kitchen_dispatch",
      passcode: seedStaffPasscode("ADMIN_KITCHEN_PASSCODE", "KitchenOps#2026"),
      isActive: true,
      tokenVersion: 0,
      createdAt: "2026-11-26T08:05:00.000Z",
      lastLoginAt: null,
    },
    {
      id: "staff-accounts-01",
      name: "Accounts & Billing Lead",
      email: "accounts@bakinfy.com",
      staffRole: "accounts",
      passcode: seedStaffPasscode("ADMIN_ACCOUNTS_PASSCODE", "AccountsOps#2026"),
      isActive: true,
      tokenVersion: 0,
      createdAt: "2026-11-26T08:10:00.000Z",
      lastLoginAt: null,
    },
    {
      id: "staff-catalog-01",
      name: "Catalog & Storefront Ops",
      email: "catalog@bakinfy.com",
      staffRole: "catalog_content",
      passcode: seedStaffPasscode("ADMIN_CATALOG_PASSCODE", "CatalogOps#2026"),
      isActive: true,
      tokenVersion: 0,
      createdAt: "2026-11-26T08:15:00.000Z",
      lastLoginAt: null,
    },
  ];

  private readonly auditLogs: AuditLogEntry[] = [
    {
      id: "aud-boot-01",
      timestamp: "2026-11-28T00:00:00.000Z",
      actorEmail: "system@bakinfy.com",
      actorRole: "system",
      action: "CONTROL_TOWER_INITIALIZED",
      targetType: "security",
      targetId: "rbac-v1",
      severity: "info",
      summary:
        "Owner vs. Staff RBAC, immutable black-box audit log, and Archive Vault initialized.",
    },
  ];

  private readonly archiveVault: ArchiveRecord[] = [];
  private readonly approvalRequests: ApprovalRequestRecord[] = [];
  private readonly loginGuard = new LoginAttemptGuard(5, 15 * 60 * 1000);

  constructor(private readonly persistence: RuntimePersistenceService) {}

  async onModuleInit() {
    await this.hydrateStore();
  }

  private async hydrateStore() {
    const parsed = await this.persistence.load<{
      staffAccounts?: StaffAccountRecord[];
      auditLogs?: AuditLogEntry[];
      archiveVault?: ArchiveRecord[];
      approvalRequests?: ApprovalRequestRecord[];
      loginLockouts?: Record<string, LockoutRecord>;
      usedTotpWindows?: Record<string, number>;
    }>("control_tower", "control-tower.json");

    if (!parsed) return;
    if (
      Array.isArray(parsed.staffAccounts) &&
      parsed.staffAccounts.length > 0
    ) {
      this.staffAccounts.splice(
        0,
        this.staffAccounts.length,
        ...parsed.staffAccounts,
      );
    }
    if (Array.isArray(parsed.auditLogs) && parsed.auditLogs.length > 0) {
      this.auditLogs.splice(0, this.auditLogs.length, ...parsed.auditLogs);
    }
    if (Array.isArray(parsed.archiveVault)) {
      this.archiveVault.splice(
        0,
        this.archiveVault.length,
        ...parsed.archiveVault,
      );
    }
    if (Array.isArray(parsed.approvalRequests)) {
      this.approvalRequests.splice(
        0,
        this.approvalRequests.length,
        ...parsed.approvalRequests,
      );
    }
    this.loginGuard.importRecords(parsed.loginLockouts);
    importUsedTotpWindows(parsed.usedTotpWindows);
  }

  private persistStore() {
    void this.persistence.save("control_tower", "control-tower.json", {
      staffAccounts: this.staffAccounts,
      auditLogs: this.auditLogs.slice(0, 500),
      archiveVault: this.archiveVault.slice(0, 200),
      approvalRequests: this.approvalRequests.slice(0, 200),
      loginLockouts: this.loginGuard.exportRecords(),
      usedTotpWindows: exportUsedTotpWindows(),
    });
  }

  authenticateStaffAccount(
    emailInput: string,
    passcodeInput: string,
    totpCode: string,
  ): StaffAccountRecord {
    const normalizedEmail = emailInput.trim().toLowerCase();
    const lock = this.loginGuard.assertNotLocked(normalizedEmail);
    if (lock.locked) {
      throw new CheckoutDomainError(
        "RATE_LIMITED",
        429,
        `Account temporarily locked due to repeated failed attempts. Retry in ${lock.retryAfterMinutes} minute(s).`,
      );
    }

    const account = this.staffAccounts.find(
      (s) => s.email.toLowerCase() === normalizedEmail,
    );

    const passwordMatches = account
      ? verifyPasscode(passcodeInput, account.passcode)
      : false;
    const mfaMatches = verifyAdminMfaCode(normalizedEmail, totpCode);

    if (!account || !passwordMatches || !mfaMatches) {
      const failState = this.loginGuard.recordFailure(normalizedEmail);
      this.recordAudit({
        actorEmail: normalizedEmail,
        actorRole: account?.staffRole ?? "unknown",
        action: failState.lockedNow
          ? "BRUTE_FORCE_LOCKOUT"
          : "ADMIN_LOGIN_FAILED",
        targetType: "auth",
        targetId: normalizedEmail,
        severity: failState.lockedNow ? "critical" : "warning",
        summary: failState.lockedNow
          ? `Locked admin login for ${normalizedEmail} after ${failState.failures} consecutive failures.`
          : `Failed admin sign-in attempt (${failState.failures}/5) for ${normalizedEmail}`,
      });
      if (failState.lockedNow) {
        throw new CheckoutDomainError(
          "RATE_LIMITED",
          429,
          "Too many failed sign-in attempts. Account locked for 15 minutes.",
        );
      }
      throw new CheckoutDomainError(
        "FORBIDDEN",
        401,
        "Invalid staff email, passcode, or 6-digit MFA code",
      );
    }

    if (!account.isActive) {
      this.recordAudit({
        actorEmail: account.email,
        actorRole: account.staffRole,
        action: "SUSPENDED_STAFF_LOGIN_BLOCKED",
        targetType: "auth",
        targetId: account.id,
        severity: "critical",
        summary: `Blocked suspended staff account ${account.email} (${account.staffRole}) from signing in.`,
      });
      throw new CheckoutDomainError(
        "FORBIDDEN",
        403,
        "This staff login has been suspended by the Founder (Owner).",
      );
    }

    this.loginGuard.clear(normalizedEmail);
    if (!isHashedPasscode(account.passcode)) {
      account.passcode = hashPasscode(passcodeInput);
    }
    account.lastLoginAt = new Date().toISOString();
    this.recordAudit({
      actorEmail: account.email,
      actorRole: account.staffRole,
      action: "STAFF_LOGIN",
      targetType: "auth",
      targetId: account.id,
      severity: "info",
      summary: `${account.name} signed in with role ${account.staffRole.toUpperCase()}`,
    });
    return account;
  }

  private resolveStaffAccountByEmail(normalizedEmail: string): StaffAccountRecord | null {
    const existing = this.staffAccounts.find(
      (s) => s.email.toLowerCase() === normalizedEmail,
    );
    if (existing) return existing;

    const configuredOwnerEmail = (
      process.env.ADMIN_OWNER_EMAIL ??
      process.env.ADMIN_DEMO_EMAIL ??
      "admin@bakinfy.com"
    )
      .trim()
      .toLowerCase();

    if (configuredOwnerEmail && normalizedEmail === configuredOwnerEmail) {
      const ownerAccount: StaffAccountRecord = {
        id: "staff-owner-env",
        name: "Owner (Primary Admin)",
        email: configuredOwnerEmail,
        staffRole: "owner",
        passcode: seedStaffPasscode("ADMIN_DEMO_PASSCODE", "BakinfyAdmin#2026"),
        isActive: true,
        tokenVersion: 0,
        createdAt: new Date().toISOString(),
        lastLoginAt: null,
      };
      this.staffAccounts.unshift(ownerAccount);
      this.persistStore();
      return ownerAccount;
    }

    return null;
  }

  assertStaffOtpAllowed(emailInput: string): StaffAccountRecord {
    const normalizedEmail = emailInput.trim().toLowerCase();
    const lock = this.loginGuard.assertNotLocked(normalizedEmail);
    if (lock.locked) {
      throw new CheckoutDomainError(
        "RATE_LIMITED",
        429,
        `Account temporarily locked due to repeated failed attempts. Retry in ${lock.retryAfterMinutes} minute(s).`,
      );
    }

    const account = this.resolveStaffAccountByEmail(normalizedEmail);
    if (!account) {
      this.recordAudit({
        actorEmail: normalizedEmail,
        actorRole: "unknown",
        action: "UNAUTHORIZED_ADMIN_OTP_BLOCKED",
        targetType: "auth",
        targetId: normalizedEmail,
        severity: "warning",
        summary: `Blocked unauthorized Admin OTP attempt for ${normalizedEmail}`,
      });
      throw new CheckoutDomainError(
        "FORBIDDEN",
        403,
        "Access denied for this email address.",
      );
    }

    if (!account.isActive) {
      this.recordAudit({
        actorEmail: account.email,
        actorRole: account.staffRole,
        action: "SUSPENDED_STAFF_LOGIN_BLOCKED",
        targetType: "auth",
        targetId: account.id,
        severity: "critical",
        summary: `Blocked suspended staff account ${account.email} from Admin OTP sign-in.`,
      });
      throw new CheckoutDomainError(
        "FORBIDDEN",
        403,
        "Access denied for this email address.",
      );
    }

    return account;
  }

  assertStaffSessionActive(claims: AdminSessionClaims): void {
    const account = this.staffAccounts.find(
      (s) => s.id === claims.sub || s.email.toLowerCase() === claims.email.toLowerCase(),
    );
    if (!account || !account.isActive) {
      throw new CheckoutDomainError(
        "UNAUTHENTICATED",
        401,
        "Session is no longer active. Please sign in again.",
      );
    }
    if (account.staffRole !== claims.staffRole) {
      throw new CheckoutDomainError(
        "UNAUTHENTICATED",
        401,
        "Staff permissions changed. Please sign in again.",
      );
    }
    const currentVersion = account.tokenVersion ?? 0;
    const claimVersion = claims.tv ?? 0;
    if (claimVersion !== currentVersion) {
      throw new CheckoutDomainError(
        "UNAUTHENTICATED",
        401,
        "Session has been revoked. Please sign in again.",
      );
    }
  }

  revokeStaffSessions(claims: AdminSessionClaims): void {
    const account = this.staffAccounts.find(
      (s) => s.id === claims.sub || s.email.toLowerCase() === claims.email.toLowerCase(),
    );
    if (!account) return;
    account.tokenVersion = (account.tokenVersion ?? 0) + 1;
    this.recordAudit({
      actorEmail: account.email,
      actorRole: account.staffRole,
      action: "STAFF_LOGOUT",
      targetType: "auth",
      targetId: account.id,
      severity: "info",
      summary: `${account.name} signed out and invalidated active sessions.`,
    });
  }

  recordOtpFailure(emailInput: string, account?: StaffAccountRecord): never {
    const normalizedEmail = emailInput.trim().toLowerCase();
    const failState = this.loginGuard.recordFailure(normalizedEmail);
    this.recordAudit({
      actorEmail: normalizedEmail,
      actorRole: account?.staffRole ?? "unknown",
      action: failState.lockedNow
        ? "BRUTE_FORCE_LOCKOUT"
        : "ADMIN_OTP_FAILED",
      targetType: "auth",
      targetId: normalizedEmail,
      severity: failState.lockedNow ? "critical" : "warning",
      summary: failState.lockedNow
        ? `Locked admin OTP login for ${normalizedEmail} after ${failState.failures} consecutive failures.`
        : `Failed admin Email OTP verification (${failState.failures}/5) for ${normalizedEmail}`,
    });
    if (failState.lockedNow) {
      throw new CheckoutDomainError(
        "RATE_LIMITED",
        429,
        "Too many failed verification attempts. Account locked for 15 minutes.",
      );
    }
    throw new CheckoutDomainError(
      "UNAUTHENTICATED",
      401,
      "Invalid or expired 6-digit Email OTP code.",
    );
  }

  completeStaffOtpLogin(account: StaffAccountRecord): StaffAccountRecord {
    this.loginGuard.clear(account.email.toLowerCase());
    account.lastLoginAt = new Date().toISOString();
    this.recordAudit({
      actorEmail: account.email,
      actorRole: account.staffRole,
      action: "STAFF_OTP_LOGIN",
      targetType: "auth",
      targetId: account.id,
      severity: "info",
      summary: `${account.name} signed in via Email OTP (${account.staffRole.toUpperCase()})`,
    });
    return account;
  }

  recordAudit(input: {
    actorEmail: string;
    actorRole: string;
    action: string;
    targetType: string;
    targetId: string;
    severity: AuditSeverity;
    summary: string;
    beforeSummary?: string | null;
    afterSummary?: string | null;
  }) {
    const entry: AuditLogEntry = {
      id: `aud-${randomUUID().slice(0, 8)}`,
      timestamp: new Date().toISOString(),
      actorEmail: input.actorEmail,
      actorRole: input.actorRole,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId,
      severity: input.severity,
      summary: input.summary,
      ...(input.beforeSummary !== undefined
        ? { beforeSummary: input.beforeSummary }
        : {}),
      ...(input.afterSummary !== undefined
        ? { afterSummary: input.afterSummary }
        : {}),
    };
    this.auditLogs.unshift(entry);
    if (this.auditLogs.length > 500) {
      this.auditLogs.length = 500;
    }
    this.persistStore();
    return entry;
  }

  archiveDeletedItem(input: {
    entityType: ArchiveEntityType;
    entityKey: string;
    title: string;
    actor?: AdminSessionClaims;
    reason?: string;
    payload: unknown;
  }) {
    const record: ArchiveRecord = {
      id: `arc-${randomUUID().slice(0, 8)}`,
      entityType: input.entityType,
      entityKey: input.entityKey,
      title: input.title,
      deletedByEmail: input.actor?.email ?? "admin@bakinfy.com",
      deletedByRole: input.actor?.staffRole ?? "owner",
      reason: input.reason ?? "Owner archival via Admin Control",
      deletedAt: new Date().toISOString(),
      restoredAt: null,
      payload: structuredClone(input.payload),
    };
    this.archiveVault.unshift(record);
    this.recordAudit({
      actorEmail: record.deletedByEmail,
      actorRole: record.deletedByRole,
      action: `ARCHIVE_${input.entityType.toUpperCase()}`,
      targetType: input.entityType,
      targetId: input.entityKey,
      severity: "critical",
      summary: `Archived ${input.entityType.replace(/_/g, " ")} "${input.title}" (${input.entityKey}) into Recovery Vault.`,
    });
    return record;
  }

  getArchivedItem(archiveId: string): ArchiveRecord {
    const found = this.archiveVault.find((a) => a.id === archiveId);
    if (!found) {
      throw new CheckoutDomainError(
        "NOT_FOUND",
        404,
        "Archived item not found",
      );
    }
    if (found.restoredAt) {
      throw new CheckoutDomainError(
        "CONFLICT",
        409,
        "This archived item has already been restored",
      );
    }
    return found;
  }

  markArchiveRestored(archiveId: string, actor?: AdminSessionClaims) {
    const found = this.getArchivedItem(archiveId);
    found.restoredAt = new Date().toISOString();
    this.recordAudit({
      actorEmail: actor?.email ?? "admin@bakinfy.com",
      actorRole: actor?.staffRole ?? "owner",
      action: `RESTORE_${found.entityType.toUpperCase()}`,
      targetType: found.entityType,
      targetId: found.entityKey,
      severity: "warning",
      summary: `Restored "${found.title}" (${found.entityKey}) from Recovery Vault.`,
    });
    return found;
  }

  listStaffAccounts() {
    return this.staffAccounts.map((s) => ({
      id: s.id,
      name: s.name,
      email: s.email,
      staffRole: s.staffRole,
      isActive: s.isActive,
      createdAt: s.createdAt,
      lastLoginAt: s.lastLoginAt,
    }));
  }

  createStaffAccount(rawInput: unknown, actor?: AdminSessionClaims) {
    const parsed = CreateStaffSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid staff account payload",
      );
    }
    const email = parsed.data.email.toLowerCase();
    if (this.staffAccounts.some((s) => s.email.toLowerCase() === email)) {
      throw new CheckoutDomainError(
        "CONFLICT",
        409,
        "A staff account with this email already exists",
      );
    }
    const created: StaffAccountRecord = {
      id: `staff-${randomUUID().slice(0, 8)}`,
      name: parsed.data.name,
      email,
      staffRole: parsed.data.staffRole,
      passcode: hashPasscode(parsed.data.passcode),
      isActive: true,
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
    };
    this.staffAccounts.push(created);
    this.recordAudit({
      actorEmail: actor?.email ?? "admin@bakinfy.com",
      actorRole: actor?.staffRole ?? "owner",
      action: "CREATE_STAFF_ACCOUNT",
      targetType: "staff",
      targetId: created.email,
      severity: "critical",
      summary: `Created ${created.staffRole.toUpperCase()} staff login for ${created.name} (${created.email}).`,
    });
    return {
      id: created.id,
      name: created.name,
      email: created.email,
      staffRole: created.staffRole,
      isActive: created.isActive,
      createdAt: created.createdAt,
      lastLoginAt: created.lastLoginAt,
    };
  }

  updateStaffAccount(
    staffId: string,
    rawInput: unknown,
    actor?: AdminSessionClaims,
  ) {
    const parsed = UpdateStaffSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid staff update",
      );
    }
    const target = this.staffAccounts.find((s) => s.id === staffId);
    if (!target) {
      throw new CheckoutDomainError("NOT_FOUND", 404, "Staff account not found");
    }
    if (target.id === "staff-owner-01" && parsed.data.isActive === false) {
      throw new CheckoutDomainError(
        "CONFLICT",
        409,
        "Primary Founder (Owner) account cannot be suspended",
      );
    }
    const prevSummary = `role=${target.staffRole}, active=${target.isActive}`;
    const shouldRevoke =
      (parsed.data.staffRole !== undefined && parsed.data.staffRole !== target.staffRole) ||
      (parsed.data.isActive !== undefined && parsed.data.isActive !== target.isActive) ||
      parsed.data.passcode !== undefined;
    if (parsed.data.staffRole !== undefined) {
      target.staffRole = parsed.data.staffRole;
    }
    if (parsed.data.isActive !== undefined) {
      target.isActive = parsed.data.isActive;
    }
    if (parsed.data.passcode !== undefined) {
      target.passcode = hashPasscode(parsed.data.passcode);
    }
    if (shouldRevoke) {
      target.tokenVersion = (target.tokenVersion ?? 0) + 1;
    }
    this.recordAudit({
      actorEmail: actor?.email ?? "admin@bakinfy.com",
      actorRole: actor?.staffRole ?? "owner",
      action: "UPDATE_STAFF_ACCOUNT",
      targetType: "staff",
      targetId: target.email,
      severity: "critical",
      summary: `Updated staff account ${target.email}.`,
      beforeSummary: prevSummary,
      afterSummary: `role=${target.staffRole}, active=${target.isActive}`,
    });
    return {
      id: target.id,
      name: target.name,
      email: target.email,
      staffRole: target.staffRole,
      isActive: target.isActive,
      createdAt: target.createdAt,
      lastLoginAt: target.lastLoginAt,
    };
  }

  createApprovalRequest(rawInput: unknown, actor: AdminSessionClaims) {
    const parsed = CreateApprovalRequestSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid approval request",
      );
    }
    const req: ApprovalRequestRecord = {
      id: `req-${randomUUID().slice(0, 8)}`,
      requestedByEmail: actor.email,
      requestedByRole: actor.staffRole,
      entityType: parsed.data.entityType,
      targetKey: parsed.data.targetKey,
      targetLabel: parsed.data.targetLabel,
      reason: parsed.data.reason,
      status: "pending",
      createdAt: new Date().toISOString(),
      resolvedAt: null,
      resolvedByEmail: null,
      resolutionNote: null,
    };
    this.approvalRequests.unshift(req);
    this.recordAudit({
      actorEmail: actor.email,
      actorRole: actor.staffRole,
      action: "REQUEST_OWNER_DELETION",
      targetType: req.entityType,
      targetId: req.targetKey,
      severity: "warning",
      summary: `${actor.email} (${actor.staffRole.toUpperCase()}) requested Owner approval to remove "${req.targetLabel}": ${req.reason}`,
    });
    return req;
  }

  parseResolution(rawInput: unknown) {
    const parsed = ResolveApprovalRequestSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new CheckoutDomainError(
        "VALIDATION_ERROR",
        400,
        parsed.error.issues[0]?.message ?? "Invalid decision payload",
      );
    }
    return parsed.data;
  }

  getApprovalRequest(requestId: string): ApprovalRequestRecord {
    const found = this.approvalRequests.find((r) => r.id === requestId);
    if (!found) {
      throw new CheckoutDomainError(
        "NOT_FOUND",
        404,
        "Approval request not found",
      );
    }
    if (found.status !== "pending") {
      throw new CheckoutDomainError(
        "CONFLICT",
        409,
        "Approval request has already been resolved",
      );
    }
    return found;
  }

  markRequestResolved(
    requestId: string,
    decision: "approved" | "rejected",
    actor: AdminSessionClaims,
    resolutionNote?: string,
  ) {
    const req = this.getApprovalRequest(requestId);
    req.status = decision;
    req.resolvedAt = new Date().toISOString();
    req.resolvedByEmail = actor.email;
    req.resolutionNote = resolutionNote ?? null;
    this.recordAudit({
      actorEmail: actor.email,
      actorRole: actor.staffRole,
      action: `OWNER_${decision.toUpperCase()}_REQUEST`,
      targetType: req.entityType,
      targetId: req.targetKey,
      severity: decision === "approved" ? "critical" : "info",
      summary: `Founder ${decision} deletion request for "${req.targetLabel}" requested by ${req.requestedByEmail}.`,
    });
    return req;
  }

  listAuditLogs(limit = 100) {
    return this.auditLogs.slice(0, limit);
  }

  listArchiveVault() {
    return this.archiveVault;
  }

  listApprovalRequests() {
    return this.approvalRequests;
  }

  getPendingRequestCount() {
    return this.approvalRequests.filter((r) => r.status === "pending").length;
  }
}
