import { atom } from 'nanostores';

const initial = {
  currentOrganizationId: '',
};

export type CurrentOrganization = {
  currentOrganizationId: string;
};

export const currentOrganization = atom<CurrentOrganization>(initial);

export function setCurrentOrganizationId(id: string): CurrentOrganization {
  currentOrganization.set({ currentOrganizationId: id });
  return currentOrganization.get();
}

export function clearCurrentOrganizationId(): CurrentOrganization {
  currentOrganization.set({ currentOrganizationId: '' });
  return currentOrganization.get();
}

export function getCurrentOrganization(): CurrentOrganization {
  return currentOrganization.get();
}