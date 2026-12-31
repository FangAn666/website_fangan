<script lang="ts">
  import { onMount } from 'svelte'
  import {
    fetchPortfolioItems,
    getPortfolioItem,
    type PortfolioItem,
  } from '../../data/portfolio'
  import { isSupabaseConfigured } from '../../data/api'

  let { itemId }: { itemId: string } = $props()

  let item = $state<PortfolioItem | null>(null)
  let loading = $state(isSupabaseConfigured())
  let loadError = $state('')

  onMount(async () => {
    if (!isSupabaseConfigured()) {
      item = getPortfolioItem(itemId) ?? null
      return
    }

    try {
      const items = await fetchPortfolioItems()
      item = items.find((candidate) =>
        (candidate.thumbnailUrl || candidate.id) === itemId
      ) ?? null
      // console.info('[Supabase] Portfolio detail:', item ?? 'null')
    } catch (error) {
      console.error('Unable to load portfolio item:', error)
      item = null
      loadError = 'Unable to load project.'
    } finally {
      loading = false
    }
  })

  let mediaItems = $derived.by(() => {
    if (!item) return []
    return item.mediaUrls
  })
  let currentMediaIndex = $state(0)
  let media = $derived(mediaItems[currentMediaIndex])

  $effect(() => {
    itemId
    currentMediaIndex = 0
  })

  function changeMedia(direction: number) {
    if (mediaItems.length < 2) return
    currentMediaIndex =
      (currentMediaIndex + direction + mediaItems.length) % mediaItems.length
  }
</script>

<section class="detail-page">
  <article class="portfolio-detail">
    <div class="portfolio-detail-container">
      <a class="detail-back" href="#portfolio">← Portfolio</a>

      {#if !item}
        <p class="portfolio-empty">
          {loading ? 'Loading project...' : loadError || 'Project unavailable.'}
        </p>
      {:else if media}
        <section class="portfolio-media" aria-label="Project media">
          {#if media.type === 'video'}
            <video src={media.url} controls preload="metadata">
              <track kind="captions" src="" srclang="en" label="English" />
            </video>
          {:else}
            <img src={media.url} alt={item.title} />
          {/if}
          {#if mediaItems.length > 1}
            <button class="media-arrow media-arrow-left" type="button" aria-label="Previous media" onclick={() => changeMedia(-1)}>←</button>
            <button class="media-arrow media-arrow-right" type="button" aria-label="Next media" onclick={() => changeMedia(1)}>→</button>
          {/if}
        </section>
        <header class="portfolio-detail-header">
          <h1>{item.title}</h1>
        </header>
        {#if item.content}
          <div class="portfolio-detail-content">
            {@html item.content}
          </div>
        {/if}
      {:else}
        <header class="portfolio-detail-header portfolio-detail-text-card">
          <h1>{item.title}</h1>
        </header>
        {#if item.content}
          <div class="portfolio-detail-content">
            {@html item.content}
          </div>
        {/if}
      {/if}
    </div>
  </article>
</section>