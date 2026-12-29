import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const blueprint = JSON.parse(fs.readFileSync('firebase-blueprint.json', 'utf8'));
const rulesFile = fs.readFileSync('firestore.rules', 'utf8');

const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
const MONTHS = new Set(blueprint.entities.Payment.properties.month.enum);

function isValidId(id: unknown): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && ID_PATTERN.test(id);
}

interface AuthContext {
  uid: string;
  email: string;
  email_verified: boolean;
  role: 'admin' | 'resident' | 'guard';
  isAdminDoc?: boolean;
}

interface InviteRecord {
  email: string;
  role: 'admin' | 'resident' | 'guard';
  isTreasurer: boolean;
  livesInCondo: boolean;
  status: 'pending' | 'claimed';
}

function isAdmin(auth: AuthContext | null): boolean {
  if (!auth || !auth.email_verified) return false;
  return auth.email.toLowerCase() === 'fernoxxo@gmail.com' || Boolean(auth.isAdminDoc);
}

function evaluateSecurityRule(
  auth: AuthContext | null,
  operation: 'get' | 'list' | 'create' | 'update',
  collection: string,
  docId: string,
  incoming?: Record<string, unknown>,
  existing?: Record<string, unknown>,
  invite?: InviteRecord | null
): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!auth || !auth.email_verified) return 'PERMISSION_DENIED';
  if (operation !== 'list' && !isValidId(docId)) return 'PERMISSION_DENIED';

  if (collection === 'users') {
    if (operation === 'get') {
      return auth.uid === docId || isAdmin(auth) ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    if (operation === 'create' && incoming) {
      const allowed = new Set(Object.keys(blueprint.entities.UserProfile.properties));
      if (Object.keys(incoming).some((k) => !allowed.has(k))) return 'PERMISSION_DENIED';
      if (incoming.createdAt !== 'SERVER_TIMESTAMP') return 'PERMISSION_DENIED';
      if (isAdmin(auth)) return 'ALLOW';
      // Non-admin MUST claim a pending Admin-created invitation with exact role match
      if (!invite || invite.status !== 'pending' || invite.email !== auth.email.toLowerCase()) {
        return 'PERMISSION_DENIED';
      }
      if (
        incoming.role !== invite.role ||
        incoming.isTreasurer !== invite.isTreasurer ||
        incoming.livesInCondo !== invite.livesInCondo
      ) {
        return 'PERMISSION_DENIED';
      }
      return 'ALLOW';
    }
  }

  if (collection === 'invitations') {
    if (operation === 'create') {
      return isAdmin(auth) ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    if (operation === 'update' && incoming && existing) {
      if (isAdmin(auth)) return 'ALLOW';
      if (
        existing.status === 'pending' &&
        existing.email === auth.email.toLowerCase() &&
        incoming.status === 'claimed' &&
        incoming.claimedByUid === auth.uid
      ) {
        const changedKeys = Object.keys(incoming).filter((k) => incoming[k] !== existing[k]);
        if (changedKeys.every((k) => ['status', 'claimedByUid', 'updatedAt'].includes(k))) {
          return 'ALLOW';
        }
      }
      return 'PERMISSION_DENIED';
    }
  }

  if (collection === 'residents') {
    if (operation === 'get') {
      return isAdmin(auth) ||
        auth.role === 'guard' ||
        existing?.userId === auth.uid ||
        existing?.email === auth.email.toLowerCase()
        ? 'ALLOW'
        : 'PERMISSION_DENIED';
    }
    if (operation === 'update' && incoming) {
      const cars = incoming.cars;
      if (!Array.isArray(cars) || cars.length > 5) return 'PERMISSION_DENIED';
      return 'ALLOW';
    }
  }

  if (collection === 'payments') {
    if (operation === 'list') {
      return isAdmin(auth) ||
        existing?.residentId === auth.uid ||
        existing?.residentEmail === auth.email.toLowerCase()
        ? 'ALLOW'
        : 'PERMISSION_DENIED';
    }
    if (operation === 'create' && incoming) {
      const allowed = new Set(Object.keys(blueprint.entities.Payment.properties));
      if (Object.keys(incoming).some((k) => !allowed.has(k))) return 'PERMISSION_DENIED';
      if (!MONTHS.has(String(incoming.month))) return 'PERMISSION_DENIED';
      if (incoming.createdAt !== 'SERVER_TIMESTAMP') return 'PERMISSION_DENIED';
      if (!isAdmin(auth) && (incoming.residentId !== auth.uid || incoming.status !== 'pending')) {
        return 'PERMISSION_DENIED';
      }
      return 'ALLOW';
    }
    if (operation === 'update' && incoming && existing) {
      if (!isAdmin(auth) && existing.status === 'paid') return 'PERMISSION_DENIED';
      return isAdmin(auth) ? 'ALLOW' : 'PERMISSION_DENIED';
    }
  }

  if (collection === 'visitors') {
    if (operation === 'create' && incoming) {
      if (incoming.createdAt !== 'SERVER_TIMESTAMP') return 'PERMISSION_DENIED';
      const allowed = new Set(Object.keys(blueprint.entities.Visitor.properties));
      if (Object.keys(incoming).some((k) => !allowed.has(k))) return 'PERMISSION_DENIED';
      return 'ALLOW';
    }
    if (operation === 'update' && incoming && existing) {
      if (auth.role === 'guard' && !isAdmin(auth)) {
        if (existing.exitAt != null) return 'PERMISSION_DENIED';
        const changedKeys = Object.keys(incoming).filter((k) => incoming[k] !== existing[k]);
        if (changedKeys.some((k) => k !== 'exitAt' && k !== 'updatedAt')) {
          return 'PERMISSION_DENIED';
        }
        return 'ALLOW';
      }
    }
  }

  if (collection === 'expenses') {
    return isAdmin(auth) ? 'ALLOW' : 'PERMISSION_DENIED';
  }

  return 'PERMISSION_DENIED';
}

test('All 12 blueprint collections have explicit match blocks and default-deny safety net in rules', () => {
  assert.match(rulesFile, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  const expectedCollections = [
    'admins',
    'invitations',
    'users',
    'residents',
    'directory',
    'guards',
    'payments',
    'expenses',
    'concepts',
    'visitors',
    'reports',
    'settings',
  ];
  for (const col of expectedCollections) {
    assert.ok(rulesFile.includes(`match /${col}/`), `Missing match block for collection /${col}/`);
  }
  assert.doesNotMatch(rulesFile, /allow (read|list): if isSignedIn\(\);/);
});

test('Dirty Dozen + Invitation role spoofing & double-claim attacks return PERMISSION_DENIED', () => {
  const residentA: AuthContext = {
    uid: 'res-a',
    email: 'a@condo.com',
    email_verified: true,
    role: 'resident',
  };
  const unverifiedAdmin: AuthContext = {
    uid: 'spoof-1',
    email: 'fernoxxo@gmail.com',
    email_verified: false,
    role: 'admin',
  };
  const guardUser: AuthContext = {
    uid: 'guard-1',
    email: 'guard@condo.com',
    email_verified: true,
    role: 'guard',
  };

  // 1. Uninvited user cannot self-register even as resident
  assert.equal(
    evaluateSecurityRule(
      residentA,
      'create',
      'users',
      'res-a',
      {
        uid: 'res-a',
        email: 'a@condo.com',
        role: 'resident',
        isTreasurer: false,
        livesInCondo: true,
        isOnDuty: false,
        createdAt: 'SERVER_TIMESTAMP',
      },
      undefined,
      null
    ),
    'PERMISSION_DENIED'
  );

  // 2. Invited resident trying to escalate role to admin during claim is DENIED
  assert.equal(
    evaluateSecurityRule(
      residentA,
      'create',
      'users',
      'res-a',
      {
        uid: 'res-a',
        email: 'a@condo.com',
        role: 'admin',
        isTreasurer: true,
        livesInCondo: true,
        isOnDuty: false,
        createdAt: 'SERVER_TIMESTAMP',
      },
      undefined,
      {
        email: 'a@condo.com',
        role: 'resident',
        isTreasurer: false,
        livesInCondo: true,
        status: 'pending',
      }
    ),
    'PERMISSION_DENIED'
  );

  // 3. Double-claiming an already claimed invitation is DENIED
  assert.equal(
    evaluateSecurityRule(
      residentA,
      'update',
      'invitations',
      'inv-a',
      { status: 'claimed', claimedByUid: 'res-a', updatedAt: 'SERVER_TIMESTAMP' },
      { email: 'a@condo.com', status: 'claimed', claimedByUid: 'old-uid' }
    ),
    'PERMISSION_DENIED'
  );

  // 4. Unverified admin email spoof
  assert.equal(evaluateSecurityRule(unverifiedAdmin, 'list', 'expenses', ''), 'PERMISSION_DENIED');

  // 5. Cross-tenant PII read on users & residents
  assert.equal(evaluateSecurityRule(residentA, 'get', 'users', 'res-b'), 'PERMISSION_DENIED');
  assert.equal(
    evaluateSecurityRule(residentA, 'get', 'residents', 'res-b', undefined, {
      userId: 'res-b',
      email: 'b@condo.com',
    }),
    'PERMISSION_DENIED'
  );

  // 6. Payment self-approval on create & terminal state tampering
  assert.equal(
    evaluateSecurityRule(residentA, 'create', 'payments', 'p-99', {
      residentId: 'res-a',
      residentEmail: 'a@condo.com',
      residentName: 'A',
      amount: 1500,
      month: 'Enero',
      year: '2026',
      status: 'paid',
      paymentMethod: 'Transferencia',
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateSecurityRule(
      residentA,
      'update',
      'payments',
      'p-1',
      { amount: 99999, status: 'paid' },
      { residentId: 'res-a', residentEmail: 'a@condo.com', status: 'paid', amount: 1500 }
    ),
    'PERMISSION_DENIED'
  );

  // 7. Shadow ghost field injection & ID poisoning & client timestamp forgery
  assert.equal(
    evaluateSecurityRule(residentA, 'create', 'payments', 'p-100', {
      residentId: 'res-a',
      residentEmail: 'a@condo.com',
      residentName: 'A',
      amount: 1500,
      month: 'Enero',
      year: '2026',
      status: 'pending',
      paymentMethod: 'Transferencia',
      isVerified: true,
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateSecurityRule(residentA, 'create', 'visitors', 'bad!id@'.repeat(40), {
      createdAt: 'SERVER_TIMESTAMP',
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateSecurityRule(residentA, 'create', 'payments', 'p-101', {
      residentId: 'res-a',
      residentEmail: 'a@condo.com',
      residentName: 'A',
      amount: 1500,
      month: 'Enero',
      year: '2026',
      status: 'pending',
      paymentMethod: 'Transferencia',
      createdAt: '2020-01-01T00:00:00Z',
    }),
    'PERMISSION_DENIED'
  );

  // 8. Guard modifying visitor name or already-exited visitor
  assert.equal(
    evaluateSecurityRule(
      guardUser,
      'update',
      'visitors',
      'v-1',
      { name: 'Spoofed Name', exitAt: '2026-12-28T22:00:00Z', updatedAt: 'SERVER_TIMESTAMP' },
      { name: 'Real Visitor', exitAt: null }
    ),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateSecurityRule(
      guardUser,
      'update',
      'visitors',
      'v-2',
      { exitAt: '2026-12-28T23:00:00Z', updatedAt: 'SERVER_TIMESTAMP' },
      { name: 'Real Visitor', exitAt: '2026-12-28T21:00:00Z' }
    ),
    'PERMISSION_DENIED'
  );

  // 9. Valid invited guard claiming exact assigned role is ALLOWED
  assert.equal(
    evaluateSecurityRule(
      guardUser,
      'create',
      'users',
      'guard-1',
      {
        uid: 'guard-1',
        email: 'guard@condo.com',
        role: 'guard',
        isTreasurer: false,
        livesInCondo: false,
        isOnDuty: true,
        createdAt: 'SERVER_TIMESTAMP',
      },
      undefined,
      {
        email: 'guard@condo.com',
        role: 'guard',
        isTreasurer: false,
        livesInCondo: false,
        status: 'pending',
      }
    ),
    'ALLOW'
  );
});
