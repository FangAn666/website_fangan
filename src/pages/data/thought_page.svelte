<script lang="ts">
  import { onMount } from 'svelte'
  import {
    fetchThoughts,
    getThoughtById,
    type ThoughtItem,
  } from '../../data/thoughts'
  import { isSupabaseConfigured } from '../../data/api'

  let { thoughtId }: { thoughtId: string } = $props()

  let thought = $state<ThoughtItem | null>(null)
  let loading = $state(isSupabaseConfigured())
  let loadError = $state('')

  onMount(async () => {
    if (!isSupabaseConfigured()) {
      thought = getThoughtById(thoughtId) ?? null
      loading = false
      return
    }

    try {
      const thoughts = await fetchThoughts()
      thought = thoughts.find((candidate) =>
        (candidate.thoid ?? candidate.id) === thoughtId
      ) ?? null
      // console.info('[Supabase] Thought detail:', thought ?? 'null')
    } catch (error) {
      console.error('Unable to load thought:', error)
      thought = null
      loadError = 'Unable to load thought.'
    } finally {
      loading = false
    }
  })

  let mediaItems = $derived.by(() => {
    if (!thought) return []
    return thought.mediaUrls
  })
  let currentMediaIndex = $state(0)
  let media = $derived(mediaItems[currentMediaIndex])

  $effect(() => {
    thoughtId
    currentMediaIndex = 0
  })

  function changeMedia(direction: number) {
    if (mediaItems.length < 2) return
    currentMediaIndex =
      (currentMediaIndex + direction + mediaItems.length) % mediaItems.length
  }
</script>

<article class="thought-detail-page">
  {#if !thought}
    <p class="thoughts-empty">
      {loading ? 'Loading thought...' : loadError || 'Thought unavailable.'}
    </p>
  {:else}
  <header class="thought-detail-header">
    <a class="detail-back" href="#thoughts">← Thoughts</a>

    <div class="thought-title-row">
      <h1>{thought?.title ?? 'Thought'}</h1>

    </div>
  </header>

  <div class="thought-detail-content">
    <p>{thought?.content ?? 'This is placeholder article content.'}</p>
  </div>
  
  <!-- TODO: Fetch article media and hide this section when mediaUrl is empty. -->
  {#if media}
    <section class="thought-media" aria-label="Article media">
      {#if media.type === 'video'}
        <video src={media.url} controls preload="metadata">
          <track kind="captions" src="" srclang="en" label="English" />
        </video>
      {:else}
        <img src={media.url} alt={thought?.title ?? 'Article media'} />
      {/if}
      {#if mediaItems.length > 1}
        <button class="media-arrow media-arrow-left" type="button" aria-label="Previous media" onclick={() => changeMedia(-1)}>←</button>
        <button class="media-arrow media-arrow-right" type="button" aria-label="Next media" onclick={() => changeMedia(1)}>→</button>
      {/if}
    </section>
  {/if}
  {/if}
</article>
