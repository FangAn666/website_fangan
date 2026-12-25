<script lang="ts">
  import { onMount } from 'svelte'
  import {
    portfolioItems,
    fetchPortfolioItems,
    type PortfolioItem,
  } from '../../data/portfolio'
  import { isSupabaseConfigured } from '../../data/api'

  type Filter = 'All' | string
  let activeFilter = $state<Filter>('All')
  let items = $state<PortfolioItem[]>(
    isSupabaseConfigured() ? [] : portfolioItems
  )
  let loading = $state(isSupabaseConfigured())
  let loadError = $state('')

  let categories = $derived.by(() => {
    const uniqueCategories = Array.from(
      new Set(
        items
          .map((item) => item.category.trim())
          .filter((category) => category.length > 0)
      )
    )
    return uniqueCategories
  })

  let filteredItems = $derived(
    activeFilter === 'All'
      ? items
      : items.filter((item) => item.category === activeFilter)
  )

  onMount(async () => {
    if (!isSupabaseConfigured()) {
      loading = false
      return
    }

    try {
      items = await fetchPortfolioItems()
      // console.info('[Supabase] Portfolio rows:', items.length)
      // console.table(items)
    } catch (error) {
      console.error('Unable to load portfolio:', error)
      loadError = 'Unable to load portfolio projects.'
      items = []
    } finally {
      loading = false
    }
  })

  function openItem(item: PortfolioItem) {
    const routeKey = item.thumbnailUrl || item.id
    window.location.hash = `portfolio/detail?id=${encodeURIComponent(routeKey)}`
  }
</script>

<section class="portfolio-page">
  {#if categories.length >= 2}
  <div class="portfolio-tabs" role="tablist" aria-label="Filter portfolio items">
    <button
      type="button"
      role="tab"
      aria-selected={activeFilter === 'All'}
      class:active={activeFilter === 'All'}
      onclick={() => activeFilter = 'All'}
    >
      All
    </button>
    {#each categories as category}
      <button
        type="button"
        role="tab"
        aria-selected={activeFilter === category}
        class:active={activeFilter === category}
        onclick={() => activeFilter = category}
      >
        {category}
      </button>
    {/each}
  </div>
  {/if}

  <div class="portfolio-grid" aria-live="polite">
    {#if loading}
      <p class="portfolio-empty">Loading projects...</p>
    {:else if loadError}
      <p class="portfolio-empty">{loadError}</p>
    {:else if filteredItems.length === 0}
      <p class="portfolio-empty">No projects available.</p>
    {:else}
      {#each filteredItems as item (item.id)}
      <article class="portfolio-card">
        <button
          type="button"
          class="portfolio-card-button"
          aria-label={`View ${item.title}`}
          onclick={() => openItem(item)}
        >
          <div class="portfolio-card-cover">
            {#if item.mediaUrls.find((media) => media.type === 'image')}
              <img
                src={item.mediaUrls.find((media) => media.type === 'image')?.url}
                alt=""
                loading="lazy"
              />
            {:else}
              <div class="portfolio-cover-placeholder" aria-hidden="true">
                <span>{item.title}</span>
              </div>
            {/if}
          </div>
          <div class="portfolio-card-content">
            <h2>{item.title}</h2>
            <p>{item.subtitle}</p>
          </div>
        </button>
      </article>
      {/each}
    {/if}
  </div>
</section>