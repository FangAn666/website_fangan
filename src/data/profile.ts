import {
  fetchSupabaseRows,
  normalizeStringArray,
} from './api'

export interface SocialUrls {
  github?: string
  linkedin?: string
  resume?: string
}

export const fallbackSocialUrls: SocialUrls = {
  github: 'https://github.com/',
  linkedin: 'https://www.linkedin.com/',
  resume: '',
}

export function normalizeSocialUrls(value: unknown): SocialUrls {
  if (!value) return {}

  let socialValue = value
  if (typeof value === 'string') {
    try {
      socialValue = JSON.parse(value)
    } catch {
      return {}
    }
  }

  if (!socialValue || typeof socialValue !== 'object') return {}

  const candidate = socialValue as Record<string, unknown>
  return {
    github: typeof candidate.github === 'string' ? candidate.github : undefined,
    linkedin: typeof candidate.linkedin === 'string' ? candidate.linkedin : undefined,
    resume: typeof candidate.resume === 'string' ? candidate.resume : undefined,
  }
}

export interface ProfileData {
  realName: string
  brandName: string
  summer: string
  about: string
  avatarUrl: string
  available: boolean
  email: string
  socialUrls: SocialUrls
  whatIDo: string[]
  experience: string[]
}

export interface ExwhatData {
  whatIDo: string[]
  experience: string[]
}

// TODO: Replace this placeholder with a profile record fetched from Supabase/API.
export const profile: ProfileData = {
  realName: 'George Ling Lee Onn',
  brandName: 'Fang An',
  summer: 'Product designer and front-end developer',
  about:
    'My work sits where strategy, visual design and technology meet. I help teams turn early ideas into memorable, accessible digital products.',
  avatarUrl: '',
  available: true,
  email: 'glinfang241@gmail.com',
  socialUrls: {
    github: fallbackSocialUrls.github,
    linkedin: fallbackSocialUrls.linkedin,
    resume: '',
  },
  whatIDo: [
    'Product strategy',
    'UI/UX design',
    'Front-end development',
  ],
  experience: [
    '8+ years creating digital work',
    'Based in Europe',
    'Working worldwide',
  ],
}

export async function fetchProfile(): Promise<ProfileData | null> {
  // TODO [Supabase]: Map your profile table columns to ProfileData.
  interface ProfileRow {
    realName?: string
    real_name?: string
    brandName?: string
    brand_name?: string
    summer?: string
    about?: string
    avatarUrl?: string
    avatar_url?: string
    available?: boolean
    email?: string
    socialUrls?: unknown
    social_urls?: unknown
    soiceUrl?: unknown
    whatIDo?: unknown
    what_i_do?: unknown
    experience?: unknown
    exwhat?: unknown
    exWhat?: unknown
  }

  const rows = await fetchSupabaseRows<ProfileRow>('Profile')
  const row = rows[0]
  if (!row) return null

  const rawExwhat = row.exwhat ?? row.exWhat
  let exwhat: ExwhatData = {
    whatIDo: [],
    experience: [],
  }

  if (typeof rawExwhat === 'string') {
    try {
      exwhat = JSON.parse(rawExwhat) as ExwhatData
    } catch {
      exwhat = {
        whatIDo: [],
        experience: [],
      }
    }
  } else if (rawExwhat && typeof rawExwhat === 'object') {
    exwhat = rawExwhat as ExwhatData
  }

  const rawSocialUrls =
    row.socialUrls ??
    row.social_urls ??
    row.soiceUrl ??
    {}
  const socialUrls = normalizeSocialUrls(rawSocialUrls)

  return {
    realName: row.realName ?? row.real_name ?? '',
    brandName: row.brandName ?? row.brand_name ?? '',
    summer: row.summer ?? '',
    about: row.about ?? '',
    avatarUrl: row.avatarUrl ?? row.avatar_url ?? '',
    available: row.available ?? false,
    email: row.email ?? '',
    socialUrls,
    whatIDo: normalizeStringArray(
      exwhat.whatIDo ?? row.whatIDo ?? row.what_i_do
    ),
    experience: normalizeStringArray(
      exwhat.experience ?? row.experience
    ),
  }
}
