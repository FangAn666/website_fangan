<script lang="ts">
  import { onMount } from 'svelte'
  import {
    fetchThoughts,
    thoughts,
    type ThoughtItem,
  } from '../../data/thoughts'
  import { isSupabaseConfigured } from '../../data/api'

  let items = $state<ThoughtItem[]>(
    isSupabaseConfigured() ? [] : thoughts
  )
  let loading = $state(isSupabaseConfigured())
  let loadError = $state('')

  let sortedThoughts = $derived([...items])

  const pageSize = 5
  let currentPage = $state(1)

  let totalPages = $derived(
    Math.max(1, Math.ceil(sortedThoughts.length / pageSize))
  )

  let visibleThoughts = $derived(
    sortedThoughts.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize
    )
  )

  function changePage(page: number) {
    if (page < 1 || page > totalPages) return
    currentPage = page
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  onMount(async () => {
    if (!isSupabaseConfigured()) {
      loading = false
      return
    }

    try {
      items = await fetchThoughts()
      // console.info('[Supabase] Thought rows:', items.length)
      // console.table(items)
    } catch (error) {
      console.error('Unable to load thoughts:', error)
      loadError = 'Unable to load thoughts.'
      items = []
    } finally {
      loading = false
    }
  })
</script>

<section class="thoughts-page">
  <div class="thoughts-list">
    {#if loading}
      <p class="thoughts-empty">Loading thoughts...</p>
    {:else if loadError}
      <p class="thoughts-empty">{loadError}</p>
    {:else if visibleThoughts.length === 0}
      <p class="thoughts-empty">No thoughts available.</p>
    {:else}
      {#each visibleThoughts as thought (thought.id)}
        {#if (thought.thoid?.trim() || thought.id)}
        <article class="thought-item">
          <a class="thought-link" href={`#thoughts/${encodeURIComponent(thought.thoid?.trim() || thought.id)}`}>
            <div class="thought-copy">
              <h2>{thought.title}</h2>
              <p>{thought.excerpt}</p>
            </div>
          </a>
        </article>
        {/if}
      {/each}
    {/if}
  </div>

  {#if sortedThoughts.length > pageSize}
    <nav class="thoughts-pagination" aria-label="Thoughts pages">
      <button
        type="button"
        disabled={currentPage === 1}
        onclick={() => changePage(currentPage - 1)}
      >
        ← Previous
      </button>

      {#each Array(totalPages) as _, index}
        <button
          type="button"
          class:active={currentPage === index + 1}
          aria-current={currentPage === index + 1 ? 'page' : undefined}
          onclick={() => changePage(index + 1)}
        >
          {index + 1}
        </button>
      {/each}

      <button
        type="button"
        disabled={currentPage === totalPages}
        onclick={() => changePage(currentPage + 1)}
      >
        Next →
      </button>
    </nav>
  {/if}
</section>