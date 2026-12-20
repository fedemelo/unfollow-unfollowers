// Runs in a logged-in instagram.com tab, after a `const usernames = [...]` line.
// The web_profile_info API answers 404 for every username, even logged in, so
// the profile page's <title> is the signal: an active account's reads
// "Name (@handle) • Instagram photos and videos", an unavailable one's is just
// "Instagram". Runs in the background because the browser tool times out at 45s.
const PAUSE_MS = 1500;

const classify = async (username) => {
  const response = await fetch(`/${encodeURIComponent(username)}/`, { credentials: 'include' });
  const html = await response.text();
  const title = ((html.match(/<title[^>]*>([^<]*)/) || [])[1] || '').trim();
  if (response.status !== 200) return { username, state: 'other', detail: `HTTP ${response.status}` };
  if (title.includes(`(&#064;${username})`)) return { username, state: 'active' };
  if (title === 'Instagram') return { username, state: 'unavailable' };
  return { username, state: 'other', detail: title.slice(0, 80) };
};

window.__profileCheck = { done: false, active: [], unavailable: [], other: [] };
(async () => {
  for (const username of usernames) {
    try {
      const { state, detail } = await classify(username);
      window.__profileCheck[state].push(detail ? `${username}: ${detail}` : username);
    } catch (error) {
      window.__profileCheck.other.push(`${username}: ${error}`);
    }
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
  }
  window.__profileCheck.done = true;
})();

JSON.stringify({ loggedIn: document.cookie.includes('ds_user_id'), started: usernames.length });
