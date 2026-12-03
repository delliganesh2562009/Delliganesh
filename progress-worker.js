const allowedOrigins = new Set([
  "https://delliganesh2562009.github.io",
  "http://127.0.0.1:5500",
  "http://localhost:5500"
]);
const cacheDurationMs = 55_000;
let cachedStats;
let cachedAt = 0;
const hackerRankHeaders = {
  "Accept": "application/json, text/html;q=0.9, */*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
  "Referer": "https://www.hackerrank.com/",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
};

const query = `
  query userPublicProfile($username: String!, $year: Int) {
    matchedUser(username: $username) {
      submitStats {
        acSubmissionNum {
          difficulty
          count
        }
        totalSubmissionNum {
          difficulty
          submissions
        }
      }
      badges {
        id
        displayName
        icon
        creationDate
      }
      profile {
        ranking
      }
      userCalendar(year: $year) {
        activeYears
        streak
        totalActiveDays
        submissionCalendar
      }
      languageProblemCount {
        languageName
        problemsSolved
      }
      tagProblemCounts {
        advanced {
          tagName
          tagSlug
          problemsSolved
        }
        intermediate {
          tagName
          tagSlug
          problemsSolved
        }
        fundamental {
          tagName
          tagSlug
          problemsSolved
        }
      }
    }
    recentAcSubmissionList(username: $username, limit: 10) {
      id
      title
      titleSlug
      timestamp
    }
    userContestRanking(username: $username) {
      attendedContestsCount
      rating
      globalRanking
      totalParticipants
      topPercentage
    }
  }
`;

function jsonResponse(body, status, origin) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  };
  if (origin && allowedOrigins.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers.Vary = "Origin";
  }
  return new Response(JSON.stringify(body), { status, headers });
}

async function fetchLeetCode() {
  const response = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Referer": "https://leetcode.com/"
    },
    body: JSON.stringify({
      query,
      variables: { username: "Delliganesh_M", year: new Date().getUTCFullYear() }
    })
  });
  if (!response.ok) throw new Error("LeetCode could not provide profile progress.");

  const result = await response.json();
  const user = result.data?.matchedUser;
  const records = user?.submitStats?.acSubmissionNum;
  const submissionRecords = user?.submitStats?.totalSubmissionNum;
  if (!user || !Array.isArray(records) || !Array.isArray(submissionRecords)) {
    throw new Error("LeetCode returned no public profile totals.");
  }

  const countFor = (difficulty) => records.find((item) => item.difficulty === difficulty)?.count;
  const submissionsFor = (difficulty) => submissionRecords.find((item) => item.difficulty === difficulty)?.submissions;
  const solved = {
    all: countFor("All"),
    easy: countFor("Easy"),
    medium: countFor("Medium"),
    hard: countFor("Hard")
  };
  const submissions = {
    all: submissionsFor("All"),
    easy: submissionsFor("Easy"),
    medium: submissionsFor("Medium"),
    hard: submissionsFor("Hard")
  };
  if (!Object.values(solved).every((count) => Number.isInteger(count) && count >= 0)) {
    throw new Error("LeetCode returned incomplete problem totals.");
  }
  if (!Object.values(submissions).every((count) => Number.isInteger(count) && count >= 0)) {
    throw new Error("LeetCode returned incomplete submission totals.");
  }

  const ranking = user.profile?.ranking;
  const calendar = user.userCalendar;
  if (
    !Number.isInteger(ranking) ||
    ranking < 0 ||
    !calendar ||
    !Array.isArray(calendar.activeYears) ||
    !Number.isInteger(calendar.streak) ||
    !Number.isInteger(calendar.totalActiveDays)
  ) {
    throw new Error("LeetCode returned incomplete profile activity.");
  }
  let activityCalendar = {};
  if (typeof calendar.submissionCalendar === "string") {
    const parsedCalendar = JSON.parse(calendar.submissionCalendar);
    if (!parsedCalendar || typeof parsedCalendar !== "object" || Array.isArray(parsedCalendar)) {
      throw new Error("LeetCode returned invalid calendar activity.");
    }
    activityCalendar = Object.fromEntries(
      Object.entries(parsedCalendar).filter(([timestamp, count]) =>
        /^\d+$/.test(timestamp) && Number.isInteger(count) && count >= 0
      )
    );
  }

  const languages = user.languageProblemCount;
  if (!Array.isArray(languages) || !languages.every((item) =>
    typeof item.languageName === "string" &&
    Number.isInteger(item.problemsSolved) &&
    item.problemsSolved >= 0
  )) {
    throw new Error("LeetCode returned invalid language statistics.");
  }

  const skillLevels = ["advanced", "intermediate", "fundamental"];
  const skills = skillLevels.flatMap((level) => {
    const recordsForLevel = user.tagProblemCounts?.[level];
    if (!Array.isArray(recordsForLevel)) throw new Error("LeetCode returned invalid skill statistics.");
    return recordsForLevel.map((item) => {
      if (
        typeof item.tagName !== "string" ||
        typeof item.tagSlug !== "string" ||
        !Number.isInteger(item.problemsSolved) ||
        item.problemsSolved < 0
      ) {
        throw new Error("LeetCode returned invalid skill statistics.");
      }
      return { name: item.tagName, slug: item.tagSlug, level, solved: item.problemsSolved };
    });
  });

  const recentSubmissions = result.data?.recentAcSubmissionList;
  if (!Array.isArray(recentSubmissions) || !recentSubmissions.every((item) =>
    typeof item.title === "string" &&
    typeof item.titleSlug === "string" &&
    /^\d+$/.test(String(item.timestamp))
  )) {
    throw new Error("LeetCode returned invalid recent submissions.");
  }

  const contest = result.data?.userContestRanking || null;
  if (contest && (
    !Number.isInteger(contest.attendedContestsCount) ||
    !Number.isFinite(contest.rating) ||
    !Number.isInteger(contest.globalRanking) ||
    !Number.isInteger(contest.totalParticipants) ||
    !Number.isFinite(contest.topPercentage)
  )) {
    throw new Error("LeetCode returned invalid contest statistics.");
  }

  const badges = Array.isArray(user.badges) ? user.badges.map((badge) => ({
    name: String(badge.displayName || badge.id),
    icon: typeof badge.icon === "string" ? new URL(badge.icon, "https://leetcode.com").href : "",
    earnedAt: badge.creationDate || ""
  })) : [];
  return {
    solved,
    submissions,
    ranking,
    activity: {
      activeYears: calendar.activeYears,
      streak: calendar.streak,
      totalActiveDays: calendar.totalActiveDays,
      submissionCalendar: activityCalendar
    },
    languages,
    skills,
    recentSubmissions,
    contest,
    badges
  };
}

async function fetchHackerRankCertificates() {
  const response = await fetch("https://www.hackerrank.com/profile/26ec040", {
    headers: hackerRankHeaders
  });
  if (!response.ok) throw new Error(`HackerRank certificate list returned ${response.status}.`);

  const html = await response.text();
  const links = [...html.matchAll(/<a\b[^>]*href=["']([^"']*\/certificates\/[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi)];
  const certificates = [];
  const seen = new Set();

  links.forEach(([, href, markup]) => {
    const url = new URL(href, "https://www.hackerrank.com");
    if (url.hostname !== "www.hackerrank.com" || seen.has(url.href)) return;

    const text = markup
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&#39;|&#x27;|&apos;/gi, "'")
      .replace(/&quot;/gi, "\"")
      .replace(/&amp;/gi, "&")
      .replace(/\s+/g, " ")
      .trim();
    const title = text
      .replace(/^Certificate:\s*/i, "")
      .replace(/\s+Verified(?:\s+skill)?$/i, "")
      .trim();
    if (!title) return;

    seen.add(url.href);
    certificates.push({ title, url: url.href });
  });

  if (!certificates.length) throw new Error("HackerRank returned no public certificate links.");
  return certificates;
}

async function fetchHackerRankProgress() {
  const response = await fetch("https://www.hackerrank.com/rest/hackers/26ec040/badges", {
    headers: hackerRankHeaders
  });
  if (!response.ok) throw new Error(`HackerRank challenge progress returned ${response.status}.`);

  const result = await response.json();
  if (result.status !== true || !Array.isArray(result.models)) {
    throw new Error("HackerRank returned invalid challenge progress.");
  }

  return result.models
    .filter((badge) => badge.badge_category === "HackerBadge::Domain")
    .map((badge) => {
      if (
        typeof badge.badge_name !== "string" ||
        !Number.isInteger(badge.solved) ||
        badge.solved < 0 ||
        !Number.isInteger(badge.total_challenges) ||
        badge.total_challenges < badge.solved
      ) {
        throw new Error("HackerRank returned incomplete domain challenge totals.");
      }

      return {
        domain: badge.badge_name,
        solved: badge.solved,
        totalChallenges: badge.total_challenges,
        stars: Number.isInteger(badge.stars) ? badge.stars : 0,
        totalStars: Number.isInteger(badge.total_stars) ? badge.total_stars : 0,
        points: Number.isFinite(badge.current_points) ? badge.current_points : 0,
        rank: Number.isInteger(badge.hacker_rank) ? badge.hacker_rank : null
      };
    });
}

async function fetchHackerRankSkills() {
  const response = await fetch("https://www.hackerrank.com/rest/hackers/26ec040/skills", {
    headers: hackerRankHeaders
  });
  if (!response.ok) throw new Error(`HackerRank profile skills returned ${response.status}.`);

  const skills = await response.json();
  if (!Array.isArray(skills) || !skills.every((skill) => typeof skill === "string")) {
    throw new Error("HackerRank returned invalid profile skills.");
  }
  return skills;
}

async function fetchHackerRankAccount() {
  const [profileResponse, scoresResponse] = await Promise.all([
    fetch("https://www.hackerrank.com/rest/contests/master/hackers/26ec040/profile", {
      headers: hackerRankHeaders
    }),
    fetch("https://www.hackerrank.com/rest/hackers/26ec040/scores", {
      headers: hackerRankHeaders
    })
  ]);
  if (!profileResponse.ok || !scoresResponse.ok) {
    throw new Error(
      `HackerRank account data returned ${profileResponse.status}; domain scores returned ${scoresResponse.status}.`
    );
  }

  const [profile, scores] = await Promise.all([profileResponse.json(), scoresResponse.json()]);
  const model = profile.model;
  if (
    !model ||
    typeof model.username !== "string" ||
    typeof model.name !== "string" ||
    !Number.isInteger(model.level) ||
    !Array.isArray(scores)
  ) {
    throw new Error("HackerRank returned invalid account and domain score data.");
  }

  return {
    username: model.username,
    name: model.name,
    country: typeof model.country === "string" ? model.country : "",
    level: model.level,
    joinedAt: typeof model.created_at === "string" ? model.created_at : "",
    title: typeof model.title === "string" ? model.title.replace(/<[^>]*>/g, "") : "",
    eventCount: Number.isInteger(model.event_count) ? model.event_count : null,
    domains: scores
      .filter((domain) => domain && typeof domain.name === "string")
      .map((domain) => ({
        name: domain.name,
        practiceScore: Number.isFinite(domain.practice?.score) ? domain.practice.score : 0,
        practiceRank: Number.isInteger(domain.practice?.rank) ? domain.practice.rank : null,
        practiceLevel: Number.isInteger(domain.practice?.level) ? domain.practice.level : null,
        contestScore: Number.isFinite(domain.contest?.score) ? domain.contest.score : 0,
        contestRank: Number.isFinite(domain.contest?.rank) ? domain.contest.rank : null
      }))
  };
}

export default {
  async fetch(request) {
    const origin = request.headers.get("Origin");
    if (origin && !allowedOrigins.has(origin)) {
      return jsonResponse({ error: "Origin is not allowed." }, 403, null);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Methods": "GET, OPTIONS",
          "Access-Control-Max-Age": "86400",
          Vary: "Origin"
        }
      });
    }

    if (request.method !== "GET") {
      return jsonResponse({ error: "Use GET to request profile progress." }, 405, origin);
    }

    const forceRefresh = new URL(request.url).searchParams.get("refresh") === "1";
    if (cachedStats && Date.now() - cachedAt < cacheDurationMs && !forceRefresh) {
      return jsonResponse(cachedStats, 200, origin);
    }

    const [leetcodeResult, hackerRankResult, hackerRankProgressResult, hackerRankSkillsResult, hackerRankAccountResult] = await Promise.allSettled([
      fetchLeetCode(),
      fetchHackerRankCertificates(),
      fetchHackerRankProgress(),
      fetchHackerRankSkills(),
      fetchHackerRankAccount()
    ]);
    const errors = {};
    const solved = leetcodeResult.status === "fulfilled" ? leetcodeResult.value.solved : null;
    const leetcode = leetcodeResult.status === "fulfilled" ? leetcodeResult.value : null;
    const badges = leetcode ? leetcode.badges : null;
    const certificates = hackerRankResult.status === "fulfilled" ? hackerRankResult.value : null;
    const hackerRankProgress = hackerRankProgressResult.status === "fulfilled" ? hackerRankProgressResult.value : null;
    const hackerRankSkills = hackerRankSkillsResult.status === "fulfilled" ? hackerRankSkillsResult.value : null;
    const hackerRankAccount = hackerRankAccountResult.status === "fulfilled" ? hackerRankAccountResult.value : null;

    if (leetcodeResult.status === "rejected") {
      errors.leetcode = leetcodeResult.reason instanceof Error ? leetcodeResult.reason.message : "Unable to read LeetCode profile.";
    }
    if (hackerRankResult.status === "rejected") {
      errors.hackerrank = hackerRankResult.reason instanceof Error ? hackerRankResult.reason.message : "Unable to read HackerRank profile.";
    }
    if (hackerRankProgressResult.status === "rejected") {
      errors.hackerrankProgress = hackerRankProgressResult.reason instanceof Error
        ? hackerRankProgressResult.reason.message
        : "Unable to read HackerRank challenge progress.";
    }
    if (hackerRankSkillsResult.status === "rejected") {
      errors.hackerrankSkills = hackerRankSkillsResult.reason instanceof Error
        ? hackerRankSkillsResult.reason.message
        : "Unable to read HackerRank profile skills.";
    }
    if (hackerRankAccountResult.status === "rejected") {
      errors.hackerrankAccount = hackerRankAccountResult.reason instanceof Error
        ? hackerRankAccountResult.reason.message
        : "Unable to read HackerRank account information.";
    }
    if (solved === null && certificates === null && hackerRankProgress === null && hackerRankSkills === null && hackerRankAccount === null) {
      return jsonResponse({ error: "Neither public profile could be refreshed.", details: errors }, 502, origin);
    }

    const responseData = {
      checkedAt: new Date().toISOString(),
      solved: leetcode ? leetcode.solved : null,
      leetcode: leetcode ? {
        submissions: leetcode.submissions,
        ranking: leetcode.ranking,
        activity: leetcode.activity,
        languages: leetcode.languages,
        skills: leetcode.skills,
        recentSubmissions: leetcode.recentSubmissions,
        contest: leetcode.contest
      } : null,
      badges,
      certificates,
      hackerRankProgress,
      hackerRankSkills,
      hackerRankAccount,
      errors
    };
    if (!Object.keys(errors).length) {
      cachedStats = responseData;
      cachedAt = Date.now();
    }
    return jsonResponse(responseData, 200, origin);
  }
};
