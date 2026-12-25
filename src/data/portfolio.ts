import demoImage from '../assets/hero.png'
import { fetchSupabaseRows, normalizeMediaUrls } from './api'

export type PortfolioMediaType = 'image' | 'video' | null

export interface MediaUrl {
  type: Exclude<PortfolioMediaType, null>
  url: string
}

export interface PortfolioItem {
  id: string
  category: string
  title: string
  subtitle: string
  content: string
  thumbnailUrl: string
  mediaUrls: MediaUrl[]
}

// TODO [Supabase]: Replace this placeholder array with fetchSupabaseRows<PortfolioItem>('Portfolio').
// The returned rows must use these PortfolioItem field names.
export const portfolioItems: PortfolioItem[] = [
  {
    id: 'placeholder-it',
    category: 'IT',
    title: 'Project title',
    subtitle: 'Short project description',
    content: 'This project explores a clear, thoughtful digital experience, combining visual structure, usability and a focused implementation.',
    thumbnailUrl: demoImage,
    mediaUrls: [{ type: 'image', url: demoImage }],
  },
  {
    id: 'placeholder-creation',
    category: 'Creation',
    title: 'Creative project',
    subtitle: 'Short creative project description',
    content: 'A creative media project presenting the concept through motion, visual storytelling and an engaging interactive experience.',
    thumbnailUrl: '',
    mediaUrls: [
      { type: 'image', url: demoImage },
      { type: 'video', url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4' },
    ],
  },
  {
    id: 'placeholder-text',
    category: 'IT',
    title: 'Text-only project',
    subtitle: 'A project without an image or video.',
    content: 'This is the full project content.',
    thumbnailUrl: '',
    mediaUrls: [],
  },
]

export function getPortfolioItem(thumbnailUrl: string): PortfolioItem | undefined {
  // TODO: Replace this lookup with a database/API request by thumbnailUrl.
  return portfolioItems.find((item) => item.thumbnailUrl === thumbnailUrl)
}

export async function fetchPortfolioItems(): Promise<PortfolioItem[]> {
  // TODO [Supabase]: Map your projects table columns to PortfolioItem.
  interface PortfolioRow {
    id?: string
    category?: string
    title: string
    subtitle: string
    content: string
    thumbnailUrl?: string
    thumbnail_url?: string
    Porfolio_uuid?: string
    porfolio_uuid?: string
    soUrls?: unknown
    Urls?: unknown
    mediaUrls?: unknown
    media_urls?: unknown
  }

  const rows = await fetchSupabaseRows<PortfolioRow>('Portfolio')

  return rows.map((row) => ({
    id: row.id ?? '',
    category: row.category?.trim() ?? '',
    title: row.title,
    subtitle: row.subtitle,
    content: row.content,
    thumbnailUrl:
      row.Porfolio_uuid ??
      row.porfolio_uuid ??
      row.thumbnailUrl ??
      row.thumbnail_url ??
      '',
    mediaUrls: normalizeMediaUrls(
      row.soUrls ?? row.Urls ?? row.mediaUrls ?? row.media_urls
    ) as MediaUrl[],
  }))
}
