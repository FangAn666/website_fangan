import demoImage from '../assets/hero.png'
import { fetchSupabaseRows, normalizeMediaUrls } from './api'

export type ThoughtMediaType = 'image' | 'video' | null

export interface MediaUrl {
  type: Exclude<ThoughtMediaType, null>
  url: string
}

export interface ThoughtItem {
  id: string
  thoid?: string
  title: string
  excerpt: string
  content: string
  mediaUrls: MediaUrl[]
}

// TODO [Supabase]: Replace this placeholder array with fetchSupabaseRows<ThoughtItem>('Thoughts').
// Add filters for published and order by updated_at descending in the API query.
export const thoughts: ThoughtItem[] = [
  {
    id: 'today-thought',
    thoid: 'today-thought',
    title: 'A thought for today',
    excerpt: 'An update created today, for a new idea or observation.',
    content: 'Today is a good moment to capture a new idea, reflect on the work, and make the next step clearer.',
    mediaUrls: [],
  },
  {
    id: 'placeholder-thought',
    thoid: 'placeholder-thought',
    title: 'A first thought',
    excerpt: 'A short introduction to an idea, note or article.',
    content: 'This is placeholder article content. Replace it with the full thought or blog post.',
    mediaUrls: [],
  },
  {
    id: 'thought-with-image',
    thoid: 'thought-with-image',
    title: 'Seeing ideas clearly',
    excerpt: 'A visual note about simplifying complex ideas.',
    content: 'Strong visual systems help an idea feel clear before anyone reads a detailed explanation.',
    mediaUrls: [{ type: 'image', url: demoImage }],
  },
  {
    id: 'thought-with-video',
    thoid: 'thought-with-video',
    title: 'Building in motion',
    excerpt: 'A short reflection on motion, pace and digital expression.',
    content: 'Motion should support meaning rather than decorate every interaction. Used with restraint, it gives a product rhythm.',
    mediaUrls: [
      { type: 'image', url: demoImage },
      { type: 'video', url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4' },
    ],
  },
]

export function getThoughtById(thoid: string): ThoughtItem | undefined {
  // TODO: Replace this lookup with a database/API request by thoid.
  return thoughts.find((thought) =>
    (thought.thoid ?? thought.id) === thoid
  )
}

export async function fetchThoughts(): Promise<ThoughtItem[]> {
  // TODO [Supabase]: Map your thoughts table columns to ThoughtItem.
  interface ThoughtRow {
    id: string
    thoid?: string
    tho_id?: string
    uuid?: string
    title: string
    excerpt: string
    content: string
    mediaUrls?: unknown
    media_urls?: unknown
  }

  const rows = await fetchSupabaseRows<ThoughtRow>('Thoughts')

  return rows.map((row) => ({
    id: row.id,
    thoid: row.thoid ?? row.tho_id ?? row.uuid ?? row.id,
    title: row.title,
    excerpt: row.excerpt,
    content: row.content,
    mediaUrls: normalizeMediaUrls(row.mediaUrls ?? row.media_urls) as MediaUrl[],
  }))
}
