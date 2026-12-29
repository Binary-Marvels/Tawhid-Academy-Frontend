type Role = 'ADMIN' | 'AGENT' | 'HR' | 'MAIN_SCHEDULER' | 'SCHEDULER';

const ROLE_RELATION_KEY = {
  ADMIN: 'Admin',
  AGENT: 'Agent',
  HR: 'Hr',
  MAIN_SCHEDULER: 'MainScheduler',
  SCHEDULER: 'Scheduler',
} as const;

interface NamedProfile {
  id: number;
  firstName?: string | null;
  lastName?: string | null;
}

interface CreatedBy {
  id: number;
  role: Role;
  username?: string | null;
  Admin?: NamedProfile | null;
  Agent?: NamedProfile | null;
  Hr?: NamedProfile | null;
  MainScheduler?: NamedProfile | null;
  Scheduler?: NamedProfile | null;
}

function getCreatedByName(createdBy?: CreatedBy | null): string {
  if (!createdBy) return '';

  const key = ROLE_RELATION_KEY[createdBy.role];
  const profile = key ? createdBy[key] : null;

  const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ');

  // fall back to username if the profile is missing
  return fullName || createdBy.username || '';
}

export default getCreatedByName;
