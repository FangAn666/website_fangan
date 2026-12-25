// TODO: Supabase REST API.
// 1. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in a local .env file.
// 2. Enable Row Level Security and add public SELECT policies for each table.
// 3. Replace the placeholder exports in profile.ts, portfolio.ts and thoughts.ts
//    with functions that use fetchSupabaseRows().

export interface SupabaseConfig {
  url: string
  anonKey: string
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

  if (!url || !anonKey) return null
  return { url: url.replace(/\/$/, ''), anonKey }
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null
}

export async function fetchSupabaseRows<T>(
  table: string,
  query = '*'
): Promise<T[]> {
  const config = getSupabaseConfig()
  if (!config) {
    throw new Error(
      'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. See .env.example.'
    )
  }

  const response = await fetch(
    `${config.url}/rest/v1/${encodeURIComponent(table)}?select=${encodeURIComponent(query)}`,
    {
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
      },
    }
  )

  if (!response.ok) {
    const message = await response.text()
    throw new Error(`Supabase ${table} request failed: ${message}`)
  }

  return response.json() as Promise<T[]>
}

export interface JsonMediaUrl {
  type: 'image' | 'video'
  url: string
}

export function normalizeMediaUrls(value: unknown): JsonMediaUrl[] {
  if (!value) return []

  let mediaValue = value
  if (typeof value === 'string') {
    try {
      mediaValue = JSON.parse(value)
    } catch {
      return []
    }
  }

  if (!Array.isArray(mediaValue)) return []

  return mediaValue.filter((item): item is JsonMediaUrl => {
    if (!item || typeof item !== 'object') return false
    const candidate = item as Record<string, unknown>
    return (
      (candidate.type === 'image' || candidate.type === 'video') &&
      typeof candidate.url === 'string'
    )
  })
}

export function normalizeStringArray(value: unknown): string[] {
  if (!value) return []

  let arrayValue = value
  if (typeof value === 'string') {
    try {
      arrayValue = JSON.parse(value)
    } catch {
      return []
    }
  }

  if (!Array.isArray(arrayValue)) return []
  return arrayValue.filter((item): item is string => typeof item === 'string')
}
