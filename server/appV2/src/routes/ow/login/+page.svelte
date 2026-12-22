<script>
  import { goto } from '$app/navigation';
  import { page } from '$app/state';

  let username = $state('');
  let password = $state('');
  let error = $state('');
  let loading = $state(false);

  async function login(e) {
    e.preventDefault();
    error = '';
    loading = true;

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.token) {
        localStorage.setItem('token', data.token);

        // only allow internal redirects (no open redirect)
        const target = page.url.searchParams.get('redirect');
        const dest = target && target.startsWith('/') && !target.startsWith('//') ? target : '/admin';
        await goto(dest);
      } else if (data.invalid !== undefined || res.status === 401) {
        error = 'Wrong username or password.';
      } else {
        error = `Login failed (${res.status}).`;
      }
    } catch {
      error = 'Server not reachable.';
    } finally {
      loading = false;
    }
  }
</script>

<div class="flex min-h-screen items-center justify-center">
  <form onsubmit={login} class="flex w-80 flex-col gap-3 rounded-lg border p-6">
    <h1 class="text-xl font-bold">Login</h1>

    <input class="rounded border p-2" placeholder="Username" autocomplete="username" bind:value={username} required />
    <input class="rounded border p-2" type="password" placeholder="Password" autocomplete="current-password" bind:value={password} required />

    {#if error}
      <p class="text-sm text-red-500">{error}</p>
    {/if}

    <button class="rounded bg-blue-600 p-2 text-white disabled:opacity-50" disabled={loading}>
      {loading ? 'Logging in…' : 'Login'}
    </button>
  </form>
</div>