import { Plan } from './planProvider.types';

/**
 * MVP plan catalog. Replaced by billing-service RPC when ready.
 */
export const FREE_PLAN: Plan = {
  name: 'Free',
  maxOrganizations: 1,
};

export const PRO_PLAN: Plan = {
  name: 'Pro',
  maxOrganizations: null,
};

export const TEAM_PLAN: Plan = {
  name: 'Team',
  maxOrganizations: null,
};
