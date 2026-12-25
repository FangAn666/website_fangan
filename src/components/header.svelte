<script lang="ts">
  import type { Route } from '../routers/router_1'

  let { route }: { route: Route } = $props()
</script>

<header class="site-header" class:is-home={route === 'home'}>
  <nav aria-label="Main navigation">
    {#if route !== 'home'}
      <a class="back-home" href="#home" aria-label="Return to home">
        <span aria-hidden="true">←</span>
        Home
      </a>
    {/if}
    <a href="#profile">Profile</a>
    <a href="#portfolio">Portfolio</a>
    <a href="#thoughts">Thoughts</a>
  </nav>
</header>