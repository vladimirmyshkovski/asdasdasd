import { atom } from 'nanostores'

export type Banner = {
  title: string;
  description?: string;
  timeout: number;
  show: boolean;
  type?: 'error' | 'success' | 'info' | 'warning'
}

export type BannerType = Banner['type']

export const banner = atom<Banner>({
  title: '',
  timeout: 3000,
  show: false
})

export function showBanner(title: string, type?: BannerType, description?: string, timeout?: number): Banner {
  timeout = timeout ? timeout : 3000
  banner.set({ ...banner.get(), show: true, title, type, description, timeout });
  return banner.get()
}

export function hideBanner(): Banner {
  banner.set({
    ...banner.get(),
    show: false,
    title: '',
    type: 'info',
    description: '',
    timeout: 3000
  });
  return banner.get()
}

export function getBanner(): Banner {
  return banner.get()
}

export function isOpen(): boolean {
    return getBanner().show
}

export function toggle(): Banner {
  const data = banner.get()
  banner.set({ ...data, show: !data.show });
  return banner.get()
}
