# Live progress refresh

GitHub Pages is static, and LeetCode blocks browser requests from other sites. The `progress-worker.js` file is a small Cloudflare Worker that fetches public LeetCode totals, submissions, rank, activity calendar, languages, skill tags, recent accepted problems, contest stats, and badges, plus HackerRank certificates, profile details and skills, practice domain scores, and public challenge progress. It caches the combined response for 55 seconds.

1. Deploy `progress-worker.js` as a Cloudflare Worker with a `workers.dev` URL.
2. Set `window.PORTFOLIO_PROGRESS_API` in `progress-config.js` to that Worker URL, for example:

   ```js
   window.PORTFOLIO_PROGRESS_API = "https://your-worker.workers.dev/";
   ```

3. Commit and push the URL change. Once connected, home/About certificate counts and the Certificates list sync when opened and every 60 seconds while visible. The Progress page also syncs on load, every 60 seconds while visible, and when returning to the tab. Manual refresh bypasses the worker cache.

The worker only returns public profile data for the configured accounts. HackerRank's public badge endpoint currently exposes domain-level challenge totals (for example, 7 of 25 C challenges), not a reliable all-domain solved total; the page labels those counts by domain. HackerRank certificates link directly to their verification pages, and LeetCode awards are displayed as badges because LeetCode does not list skill certificates on the public profile. Only data made public by each platform can be synced; updates run once per minute, not second-by-second.
