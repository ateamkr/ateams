/**
 * Phase 0 Security Rules Verification Suite (Dirty Dozen Adversarial Payloads)
 *
 * Designed to verify firestore.rules against Identity, Integrity, PII Isolation,
 * and State Invariants when executed with @firebase/rules-unit-testing against
 * the Firestore Emulator.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'create' | 'get' | 'list' | 'update' | 'delete';
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Inquiry Create',
    collectionPath: 'inquiries/inq_shadow_01',
    operation: 'create',
    auth: null,
    payload: {
      email: 'client@example.com',
      category: 'AI 시스템 구축',
      message: '문의드립니다.',
      privacyAgreed: true,
      privacyPolicyVersion: '2026-01',
      status: 'new',
      adminNote: '',
      createdAt: 'SERVER_TIMESTAMP',
      isVip: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'PIPA Consent Bypass (privacyAgreed: false)',
    collectionPath: 'inquiries/inq_nopipa_02',
    operation: 'create',
    auth: null,
    payload: {
      email: 'client@example.com',
      category: '네이버 광고대행',
      message: '광고 문의',
      privacyAgreed: false,
      privacyPolicyVersion: '2026-01',
      status: 'new',
      adminNote: '',
      createdAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Client Timestamp Forgery',
    collectionPath: 'inquiries/inq_ts_03',
    operation: 'create',
    auth: null,
    payload: {
      email: 'client@example.com',
      category: '네이버 광고대행',
      message: '광고 문의',
      privacyAgreed: true,
      privacyPolicyVersion: '2026-01',
      status: 'new',
      adminNote: '',
      createdAt: '1970-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Status Shortcutting on Inquiry Create',
    collectionPath: 'inquiries/inq_status_04',
    operation: 'create',
    auth: null,
    payload: {
      email: 'client@example.com',
      category: 'AI 시스템 구축',
      message: '문의',
      privacyAgreed: true,
      privacyPolicyVersion: '2026-01',
      status: 'completed',
      adminNote: '',
      createdAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Invalid Email Format Injection',
    collectionPath: 'inquiries/inq_email_05',
    operation: 'create',
    auth: null,
    payload: {
      email: 'not-a-valid-email',
      category: 'AI 시스템 구축',
      message: '문의',
      privacyAgreed: true,
      privacyPolicyVersion: '2026-01',
      status: 'new',
      adminNote: '',
      createdAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Denial-of-Wallet Oversized Message (>2000 chars)',
    collectionPath: 'inquiries/inq_size_06',
    operation: 'create',
    auth: null,
    payload: {
      email: 'client@example.com',
      category: 'AI 시스템 구축',
      message: 'A'.repeat(2500),
      privacyAgreed: true,
      privacyPolicyVersion: '2026-01',
      status: 'new',
      adminNote: '',
      createdAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Document ID Poisoning',
    collectionPath: `inquiries/${'x'.repeat(150)}`,
    operation: 'create',
    auth: null,
    payload: {
      email: 'client@example.com',
      category: 'AI 시스템 구축',
      message: '문의',
      privacyAgreed: true,
      privacyPolicyVersion: '2026-01',
      status: 'new',
      adminNote: '',
      createdAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'PII Blanket Read by Non-Admin User',
    collectionPath: 'inquiries/inq_existing_01',
    operation: 'get',
    auth: { uid: 'regular-user-uid', email: 'regular@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Unverified Admin Email Spoof',
    collectionPath: 'inquiries',
    operation: 'list',
    auth: { uid: 'spoof-uid', email: 'ateamshero@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Self-Assigned Admin Escalation',
    collectionPath: 'admins/regular-user-uid',
    operation: 'create',
    auth: { uid: 'regular-user-uid', email: 'regular@example.com', email_verified: true },
    payload: {
      email: 'regular@example.com',
      role: 'admin',
      addedBy: 'regular-user-uid',
      createdAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Immutable Customer Email Tampering by Admin',
    collectionPath: 'inquiries/inq_existing_01',
    operation: 'update',
    auth: { uid: 'admin-uid', email: 'ateamshero@gmail.com', email_verified: true },
    payload: {
      email: 'tampered@example.com',
      status: 'in_progress',
      adminNote: 'updated',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'SiteConfig Unbounded Array & Shadow Field',
    collectionPath: 'siteConfig/main',
    operation: 'update',
    auth: { uid: 'admin-uid', email: 'ateamshero@gmail.com', email_verified: true },
    payload: {
      brandName: '에이특공대',
      injectedField: true,
    },
    expected: 'PERMISSION_DENIED',
  },
];
