<script lang="ts">
  import { onMount } from 'svelte'
  import { fetchProfile, profile as placeholderProfile, type ProfileData } from '../../data/profile'
  import { isSupabaseConfigured } from '../../data/api'

  let profile = $state<ProfileData | null>(
    isSupabaseConfigured() ? null : placeholderProfile
  )
  let loading = $state(isSupabaseConfigured())
  let loadError = $state('')

  onMount(async () => {
    if (!isSupabaseConfigured()) {
      loading = false
      return
    }

    try {
      profile = await fetchProfile()
      // console.info('[Supabase] Profile loaded:', profile ?? 'null')
    } catch (error) {
      console.error('Unable to load profile:', error)
      profile = null
      loadError = 'Unable to load profile.'
    } finally {
      loading = false
    }
  })
</script>

{#if profile}
<section class="profile-section">
  <div class="profile-layout">
    <div class="profile-card">
      {#if profile.avatarUrl}
        <img class="profile-avatar" src={profile.avatarUrl} alt={profile.realName} />
      {/if}
      {#if profile.available}
        <div class="availability"><i></i> Available for work</div>
      {/if}
    </div>

    <div class="profile-story">
      <p class="profile-lead">
        I'm {profile.realName} ({profile.brandName})<br/>
        {@html profile.summer}.
      </p>
      <p>
        {@html profile.about}
      </p>

      <div class="profile-details">
        <div>
          <p class="detail-label">What I do</p>
          <ul>
            {#each profile.whatIDo as item}
              <li>{@html item}</li>
            {/each}
          </ul>
        </div>
        <div>
          <p class="detail-label">Experience</p>
          <ul>
            {#each profile.experience as item}
              <li>{@html item}</li>
            {/each}
          </ul>
        </div>
      </div>

      <div class="profile-actions">
        <a
          class="button button-primary"
          href={`mailto:${profile.email}?subject=Website%20Inquiry&body=Hello%20${encodeURIComponent(profile.realName)},`}
          aria-label={`Send an email to ${profile.email}`}
        >
          Send me
        </a>
      </div>
    </div>
  </div>
</section>
{:else}
<section class="profile-section profile-loading" aria-live="polite">
  {#if loading}
    <p>Loading profile...</p>
  {:else if loadError}
    <p>{loadError}</p>
  {:else}
    <p>No profile data found.</p>
  {/if}
</section>
{/if}