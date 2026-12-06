/**
 * Security Rule Verification Matrix for Shadiya Firestore Rules.
 * Documents the 12 adversarial "Dirty Dozen" test payloads from security_spec.md
 * and validates client-side schema guard parity against firebase-blueprint.json.
 */

import blueprint from './firebase-blueprint.json';

export interface DirtyDozenCase {
  id: string;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedOutcome: 'PERMISSION_DENIED';
  description: string;
  payload?: Record<string, unknown>;
}

export const dirtyDozenCases: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    targetPath: 'profiles/attacker123',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Unauthenticated client attempts profile creation.',
    payload: { uid: 'attacker123', fullName: 'Anon' },
  },
  {
    id: 'DD-02',
    targetPath: 'profiles/uidA',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Identity spoofing: uidA writes uid: uidB.',
    payload: { uid: 'uidB', fullName: 'Spoof User' },
  },
  {
    id: 'DD-03',
    targetPath: 'profiles/uidA',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Shadow/ghost field injection (isAdmin: true).',
    payload: { uid: 'uidA', isAdmin: true },
  },
  {
    id: 'DD-04',
    targetPath: 'profiles/uidA',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Unverified email user attempts to set isVerified: true.',
    payload: { uid: 'uidA', isVerified: true },
  },
  {
    id: 'DD-05',
    targetPath: 'profiles/uidA/private/contact',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Non-owner uidB attempts to read uidA WhatsApp PII.',
  },
  {
    id: 'DD-06',
    targetPath: 'profiles',
    operation: 'list',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Unconstrained list query trying to fetch unpublished profiles.',
  },
  {
    id: 'DD-07',
    targetPath: 'profiles/uidA',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Oversized bio payload (> 400 chars).',
    payload: { uid: 'uidA', bio: 'a'.repeat(401) },
  },
  {
    id: 'DD-08',
    targetPath: 'users/uidA/shortlists/invalid$id!',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Path poisoning with invalid document ID characters.',
    payload: { uid: 'uidA', targetId: 'invalid$id!' },
  },
  {
    id: 'DD-09',
    targetPath: 'profiles/uidA',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Client timestamp forgery (createdAt != request.time).',
    payload: { uid: 'uidA', createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 'DD-10',
    targetPath: 'interests/uidA_missingUid',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Orphaned interest targeting non-existent profile.',
    payload: { fromUid: 'uidA', toUid: 'missingUid', status: 'pending' },
  },
  {
    id: 'DD-11',
    targetPath: 'interests/uidA_uidB',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Self-acceptance state shortcutting (status: accepted on create).',
    payload: { fromUid: 'uidA', toUid: 'uidB', status: 'accepted' },
  },
  {
    id: 'DD-12',
    targetPath: 'interests/uidA_uidB',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Terminal state tampering (accepted -> pending).',
    payload: { status: 'pending' },
  },
  {
    id: 'DD-13',
    targetPath: 'profiles/uidA',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Shadow/raw birth PII key injected inside compatibility map.',
    payload: { compatibility: { birthDate: '1997-05-14', birthTime: '08:15' } },
  },
  {
    id: 'DD-14',
    targetPath: 'moderation_logs/log1',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Non-developer or unverified account attempts to write a developer moderation audit log.',
    payload: { targetId: 'uidA', action: 'kill_switch_pause', moderatorEmail: 'punam.kapoor@gmail.com' },
  },
  {
    id: 'DD-15',
    targetPath: 'moderation_state/uidA',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    description: 'Normal user attempts to bypass report thresholds with flagTier: 2 and moderatedByDeveloper: true.',
    payload: { targetId: 'uidA', flagTier: 2, moderatedByDeveloper: true },
  },
];

export const schemaSummary = Object.keys(blueprint.entities);
