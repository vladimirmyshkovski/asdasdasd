import { atom } from 'nanostores'

const initial = {
  token: '',
  email: '',
  accessToken: '',
  refreshToken: ''
}

export type Auth = {
  token: string;
  email: string;
  accessToken: string;
  refreshToken: string;
}

export const auth = atom<Auth>(initial)

export function setToken(token: string): Auth {
  auth.set({ ...auth.get(), token });
  return auth.get()
}

export function setTokens(tokens: { accessToken: string; refreshToken: string }): Auth {
  auth.set({ ...auth.get(), ...tokens});
  return auth.get()
}

export function getAuth(): Auth {
  return auth.get()
}

export function clearAuth(): Auth {
  auth.set({
    ...auth.get(),
    ...initial
  });
  return auth.get()
}

export function getToken(): string {
  return auth.get().token
}

export function getEmail(): string {
  return auth.get().email
}

export function setEmail(email: string): Auth {
  auth.set({ ...auth.get(), email });
  return auth.get()
}