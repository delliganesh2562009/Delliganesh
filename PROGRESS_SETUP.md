# Live progress refresh

GitHub Pages is static, and LeetCode blocks browser requests from other sites. The `progress-worker.js` file is deployed as a Cloudflare Worker at `https://dg-portfolio-progress.delliganesh2562009.workers.dev/`. It fetches public LeetCode totals, submissions, rank, activity calendar, languages, skill tags, recent accepted problems, contest stats, and badges, plus HackerRank certificates, profile details and skills, practice domain scores, and public challenge progress. It caches the combined response for 55 seconds.

1. The Worker endpoint is configured in `progress-config.js`.
2. Push site changes to GitHub Pages to publish changes to the site. Once connected, home/About certificate counts and the Certificates list sync when opened and every 60 seconds while visible. The Progress page also syncs on load, every 60 seconds while visible, and when returning to the tab. Manual refresh bypasses the worker cache.

The worker only returns public profile data for the configured accounts. HackerRank's public badge endpoint currently exposes domain-level challenge totals (for example, 7 of 25 C challenges), not a reliable all-domain solved total; the page labels those counts by domain. HackerRank certificates link directly to their verification pages, and LeetCode awards are displayed as badges because LeetCode does not list skill certificates on the public profile. Only data made public by each platform can be synced; updates run once per minute, not second-by-second.
