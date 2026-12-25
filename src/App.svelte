<script lang="ts">
  import { onMount, tick } from 'svelte'
  import Header from './components/header.svelte'
  import Footer from './components/footer.svelte'
  import Home from './pages/home.svelte'
  import Profile from './pages/main/Profile.svelte'
  import Portfolio from './pages/main/Portfolio.svelte'
  import Thoughts from './pages/main/Thoughts.svelte'
  import ShowPage from './pages/data/show_page.svelte'
  import ThoughtPage from './pages/data/thought_page.svelte'
  import { getRoute, type Route } from './routers/router_1'
  import { getSupabaseConfig, isSupabaseConfigured } from './data/api'
  import { fetchProfile, profile as placeholderProfile, type ProfileData } from './data/profile'

  let route = $state<Route>('home')
  let selectedPortfolioId = $state('')
  let selectedThoughtId = $state('')
  let profile = $state<ProfileData | null>(
    isSupabaseConfigured() ? null : placeholderProfile
  )

  async function readRoute() {
    route = getRoute(window.location.hash)
    const query = window.location.hash.split('?')[1] ?? ''
    selectedPortfolioId = new URLSearchParams(query).get('id') ?? ''
    const path = window.location.hash.replace(/^#/, '').split('?')[0]
    selectedThoughtId = path.startsWith('thoughts/')
      ? path.slice('thoughts/'.length)
      : ''

    await tick()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  onMount(() => {
    const config = getSupabaseConfig()
    console.info('[Supabase] Status:', {
      configured: isSupabaseConfigured(),
      url: config?.url ?? null,
      keyDetected: Boolean(config?.anonKey),
    })
    readRoute()
    if (isSupabaseConfigured()) {
      void fetchProfile()
        .then((loadedProfile) => {
          profile = loadedProfile
          console.info('[Supabase] Footer profile loaded:', loadedProfile ?? 'null')
          console.table({
            github: loadedProfile?.socialUrls?.github ?? 'No GitHub URL',
            linkedin: loadedProfile?.socialUrls?.linkedin ?? 'No LinkedIn URL',
          })
        })
        .catch((error) => {
          console.error('[Supabase] Unable to load footer profile:', error)
          profile = placeholderProfile
        })
    }
    window.addEventListener('hashchange', readRoute)
    return () => window.removeEventListener('hashchange', readRoute)
  })
</script>

<Header route={route} />

<main class:inner-page={route !== 'home'}>
  {#if route === 'profile'}
    <Profile />
  {:else if route === 'portfolio-detail'}
    <ShowPage itemId={selectedPortfolioId} />
  {:else if route === 'portfolio'}
    <Portfolio />
  {:else if route === 'thought-detail'}
    <ThoughtPage thoughtId={selectedThoughtId} />
  {:else if route === 'thoughts'}
    <Thoughts />
  {:else}
    <Home />
  {/if}
</main>

{#if route !== 'home'}
  <Footer />
{/if}
