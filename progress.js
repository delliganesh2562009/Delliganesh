const refreshButton = document.querySelector("#progress-refresh");
const progressStatus = document.querySelector("#progress-status");
const badgeList = document.querySelector("#leetcode-badges");
const certificateList = document.querySelector(".verified-certificates");
const hackerRankProgressList = document.querySelector("#hackerrank-domain-progress");
const hackerRankSkillsList = document.querySelector("#hackerrank-skills");
const hackerRankDomainsList = document.querySelector("#hackerrank-domain-scores");
const languageList = document.querySelector("#leetcode-languages");
const skillList = document.querySelector("#leetcode-skills");
const recentSubmissionList = document.querySelector("#leetcode-recent");
const submissionTotalsList = document.querySelector("#leetcode-submission-totals");
const activityCalendar = document.querySelector("#leetcode-activity-calendar");
const apiEndpoint = String(window.PORTFOLIO_PROGRESS_API || "").trim();
const profileRefreshIntervalMs = 60_000;
let refreshInProgress = false;
let refreshAnimationTimeout;

function isCount(value) {
  return Number.isInteger(value) && value >= 0;
}

function updateCount(id, count) {
  document.querySelector(id).textContent = String(count).padStart(2, "0");
}

function renderBadges(badges) {
  badgeList.replaceChildren();
  if (!badges.length) {
    const empty = document.createElement("li");
    empty.className = "badge-empty";
    empty.textContent = "No public LeetCode badges have been earned yet.";
    badgeList.append(empty);
    return;
  }

  badges.forEach((badge) => {
    const item = document.createElement("li");
    const iconUrl = badge.icon ? new URL(badge.icon) : null;
    if (iconUrl && iconUrl.protocol === "https:" && ["leetcode.com", "assets.leetcode.com"].includes(iconUrl.hostname)) {
      const icon = document.createElement("img");
      icon.src = iconUrl.href;
      icon.alt = "";
      icon.loading = "lazy";
      item.append(icon);
    }

    const name = document.createElement("span");
    name.textContent = badge.name;
    item.append(name);
    badgeList.append(item);
  });
}

function renderCertificates(certificates) {
  certificateList.replaceChildren();
  certificates.forEach((certificate) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    const url = new URL(certificate.url);
    if (url.protocol !== "https:" || url.hostname !== "www.hackerrank.com") {
      throw new Error("HackerRank returned an invalid certificate link.");
    }

    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = certificate.title;
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    link.append(arrow);
    item.append(link);
    certificateList.append(item);
  });
}

function renderHackerRankProgress(progress) {
  hackerRankProgressList.replaceChildren();
  if (!progress.length) {
    const empty = document.createElement("li");
    empty.className = "badge-empty";
    empty.textContent = "No public challenge totals are available.";
    hackerRankProgressList.append(empty);
    return;
  }

  progress.forEach((domain) => {
    if (
      typeof domain.domain !== "string" ||
      !isCount(domain.solved) ||
      !isCount(domain.totalChallenges) ||
      domain.totalChallenges < domain.solved ||
      !isCount(domain.stars) ||
      !isCount(domain.totalStars) ||
      !Number.isFinite(domain.points) ||
      (domain.rank !== null && !isCount(domain.rank))
    ) {
      throw new Error("HackerRank returned invalid domain challenge totals.");
    }

    const item = document.createElement("li");
    const heading = document.createElement("div");
    heading.className = "hackerrank-domain-heading";
    const domainName = document.createElement("span");
    domainName.textContent = domain.domain;
    const count = document.createElement("strong");
    count.textContent = `${domain.solved} / ${domain.totalChallenges} solved`;
    heading.append(domainName, count);

    const track = document.createElement("div");
    track.className = "hackerrank-domain-track";
    track.setAttribute("aria-hidden", "true");
    const fill = document.createElement("i");
    fill.style.width = `${domain.totalChallenges ? (domain.solved / domain.totalChallenges) * 100 : 0}%`;
    track.append(fill);

    const meta = document.createElement("p");
    meta.className = "hackerrank-domain-meta";
    const rank = domain.rank === null ? "" : ` · Rank #${new Intl.NumberFormat().format(domain.rank)}`;
    meta.textContent = `${domain.stars} of ${domain.totalStars} stars · ${domain.points} points${rank}`;
    item.append(heading, track, meta);
    hackerRankProgressList.append(item);
  });
}

function renderHackerRankSkills(skills) {
  hackerRankSkillsList.replaceChildren();
  if (!skills.length) {
    const empty = document.createElement("li");
    empty.className = "badge-empty";
    empty.textContent = "No public skills are listed.";
    hackerRankSkillsList.append(empty);
    document.querySelector("#hackerrank-short-summary").textContent = "No public profile skills listed.";
    return;
  }

  document.querySelector("#hackerrank-short-summary").textContent =
    `${skills.length} public profile skill${skills.length === 1 ? "" : "s"} listed.`;
  skills.forEach((skill) => {
    if (typeof skill !== "string") throw new Error("HackerRank returned an invalid profile skill.");
    const item = document.createElement("li");
    item.textContent = skill;
    hackerRankSkillsList.append(item);
  });
}

function renderHackerRankAccount(account) {
  if (!account || typeof account.name !== "string" || typeof account.country !== "string" || !isCount(account.level)) {
    throw new Error("HackerRank returned invalid account information.");
  }

  const summary = [account.name, account.country, `Level ${account.level}`];
  if (account.joinedAt) {
    const joined = new Date(account.joinedAt);
    if (!Number.isNaN(joined.getTime())) summary.push(`Joined ${joined.toLocaleDateString()}`);
  }
  if (account.title) summary.push(`Title: ${account.title}`);
  if (isCount(account.eventCount)) summary.push(`${account.eventCount} public events`);
  document.querySelector("#hackerrank-account-summary").textContent = summary.join(" · ");

  if (!Array.isArray(account.domains)) throw new Error("HackerRank returned invalid domain scores.");
  hackerRankDomainsList.replaceChildren();
  account.domains.forEach((domain) => {
    if (
      typeof domain.name !== "string" ||
      !Number.isFinite(domain.practiceScore) ||
      !Number.isFinite(domain.contestScore) ||
      (domain.practiceRank !== null && !isCount(domain.practiceRank)) ||
      (domain.practiceLevel !== null && !isCount(domain.practiceLevel))
    ) {
      throw new Error("HackerRank returned invalid domain scores.");
    }
    const item = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = domain.name;
    const details = document.createElement("strong");
    const rank = domain.practiceRank === null ? "rank unavailable" : `rank #${domain.practiceRank.toLocaleString()}`;
    const level = domain.practiceLevel === null ? "" : ` · level ${domain.practiceLevel}`;
    details.textContent = `${domain.practiceScore} practice · ${domain.contestScore} contest · ${rank}${level}`;
    item.append(name, details);
    hackerRankDomainsList.append(item);
  });
}

function renderLeetCodeDetails(profile, solved) {
  const { submissions, ranking, activity, languages, skills, recentSubmissions, contest } = profile;
  if (
    !submissions ||
    !Object.values(submissions).every(isCount) ||
    !isCount(ranking) ||
    !activity ||
    !Array.isArray(activity.activeYears) ||
    !activity.activeYears.every(isCount) ||
    !isCount(activity.streak) ||
    !isCount(activity.totalActiveDays) ||
    !Array.isArray(languages) ||
    !Array.isArray(skills) ||
    !Array.isArray(recentSubmissions)
  ) {
    throw new Error("LeetCode returned incomplete public profile details.");
  }

  document.querySelector("#leetcode-ranking").textContent = new Intl.NumberFormat().format(ranking);
  document.querySelector("#leetcode-submissions").textContent = new Intl.NumberFormat().format(submissions.all);
  document.querySelector("#leetcode-active-days").textContent = new Intl.NumberFormat().format(activity.totalActiveDays);
  document.querySelector("#leetcode-streak").textContent = new Intl.NumberFormat().format(activity.streak);
  document.querySelector("#leetcode-acceptance").textContent = submissions.all
    ? `${((solved.all / submissions.all) * 100).toFixed(1)}%`
    : "—";
  document.querySelector("#leetcode-active-years").textContent = activity.activeYears.length
    ? `Active years: ${activity.activeYears.join(", ")}`
    : "No active years yet.";

  const contestRating = document.querySelector("#leetcode-contest-rating");
  const contestDetail = document.querySelector("#leetcode-contest-detail");
  if (contest) {
    if (
      !isCount(contest.attendedContestsCount) ||
      !Number.isFinite(contest.rating) ||
      !isCount(contest.globalRanking) ||
      !isCount(contest.totalParticipants) ||
      !Number.isFinite(contest.topPercentage)
    ) {
      throw new Error("LeetCode returned invalid contest statistics.");
    }
    contestRating.textContent = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(contest.rating);
    contestDetail.textContent = `${contest.attendedContestsCount} contests attended`;
  } else {
    contestRating.textContent = "—";
    contestDetail.textContent = "no contest rating";
  }
  document.querySelector("#leetcode-contest-summary").textContent = contest
    ? `Contest rank: #${contest.globalRanking.toLocaleString()} of ${contest.totalParticipants.toLocaleString()} · Top ${contest.topPercentage.toFixed(2)}%`
    : "No public LeetCode contest rating is listed.";

  languageList.replaceChildren();
  languages.forEach((language) => {
    if (typeof language.languageName !== "string" || !isCount(language.problemsSolved)) {
      throw new Error("LeetCode returned invalid language statistics.");
    }
    const item = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = language.languageName;
    const count = document.createElement("strong");
    count.textContent = `${language.problemsSolved} solved`;
    item.append(name, count);
    languageList.append(item);
  });

  skillList.replaceChildren();
  skills.forEach((skill) => {
    if (
      typeof skill.name !== "string" ||
      typeof skill.level !== "string" ||
      !isCount(skill.solved)
    ) {
      throw new Error("LeetCode returned invalid skill statistics.");
    }
    const item = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = skill.name;
    const details = document.createElement("small");
    details.textContent = `${skill.level[0].toUpperCase()}${skill.level.slice(1)} · ${skill.solved} solved`;
    item.append(name, details);
    skillList.append(item);
  });

  recentSubmissionList.replaceChildren();
  recentSubmissions.forEach((submission) => {
    if (
      typeof submission.title !== "string" ||
      typeof submission.titleSlug !== "string" ||
      !/^[a-z0-9-]+$/.test(submission.titleSlug) ||
      !/^\d+$/.test(String(submission.timestamp))
    ) {
      throw new Error("LeetCode returned an invalid recent submission.");
    }
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `https://leetcode.com/problems/${submission.titleSlug}/`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = submission.title;
    const date = document.createElement("small");
    date.textContent = new Date(Number(submission.timestamp) * 1000).toLocaleDateString();
    link.append(date);
    item.append(link);
    recentSubmissionList.append(item);
  });

  submissionTotalsList.replaceChildren();
  [["All", "all"], ["Easy", "easy"], ["Medium", "medium"], ["Hard", "hard"]].forEach(([label, key]) => {
    const item = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = label;
    const totals = document.createElement("strong");
    totals.textContent = `${submissions[key]} total · ${solved[key]} accepted`;
    item.append(name, totals);
    submissionTotalsList.append(item);
  });

  renderLeetCodeCalendar(activity.submissionCalendar || {}, activity.totalActiveDays, activity.streak);
}

function renderLeetCodeCalendar(calendar, totalActiveDays, streak) {
  if (!calendar || typeof calendar !== "object" || Array.isArray(calendar)) {
    throw new Error("LeetCode returned invalid calendar activity.");
  }
  activityCalendar.replaceChildren();
  const year = new Date().getUTCFullYear();
  const date = new Date(Date.UTC(year, 0, 1));
  const today = new Date();
  const end = year === today.getUTCFullYear()
    ? new Date(Date.UTC(year, today.getUTCMonth(), today.getUTCDate()))
    : new Date(Date.UTC(year, 11, 31));
  for (let day = 0; day < date.getUTCDay(); day += 1) {
    const spacer = document.createElement("span");
    spacer.setAttribute("aria-hidden", "true");
    activityCalendar.append(spacer);
  }

  const totalSubmissions = Object.entries(calendar).reduce((total, [timestamp, count]) => {
    if (!/^\d+$/.test(timestamp) || !isCount(count)) throw new Error("LeetCode returned invalid calendar activity.");
    return total + count;
  }, 0);
  for (; date <= end; date.setUTCDate(date.getUTCDate() + 1)) {
    const count = Number(calendar[Math.floor(date.getTime() / 1000)] || 0);
    if (!isCount(count)) throw new Error("LeetCode returned invalid calendar activity.");
    const cell = document.createElement("span");
    cell.dataset.level = count === 0 ? "0" : count < 3 ? "1" : count < 6 ? "2" : count < 12 ? "3" : "4";
    cell.title = `${date.toISOString().slice(0, 10)}: ${count} submissions`;
    cell.setAttribute("aria-label", cell.title);
    activityCalendar.append(cell);
  }

  document.querySelector("#leetcode-activity-summary").textContent =
    `${totalActiveDays} total active days · ${streak}-day max streak · ${totalSubmissions.toLocaleString()} submissions this year`;
}

async function refreshProgress(manual) {
  if (!apiEndpoint) {
    progressStatus.textContent = "Live profile sync is not connected yet. Deploy the companion worker and set its URL in progress-config.js.";
    return;
  }

  if (refreshInProgress) return;
  refreshInProgress = true;
  if (manual) {
    refreshButton.disabled = true;
    progressStatus.textContent = "Checking the latest public profiles…";
  }

  try {
    const requestUrl = new URL(apiEndpoint);
    if (manual) requestUrl.searchParams.set("refresh", "1");
    const response = await fetch(requestUrl.href, { cache: "no-store" });
    if (!response.ok) throw new Error(`The profile service returned ${response.status}.`);

    const data = await response.json();
    const errors = [];
    if (data.solved) {
      const counts = data.solved;
      if (![counts.all, counts.easy, counts.medium, counts.hard].every(isCount)) {
        throw new Error("LeetCode returned invalid problem totals.");
      }

      updateCount("#leetcode-solved", counts.all);
      updateCount("#leetcode-easy", counts.easy);
      updateCount("#leetcode-medium", counts.medium);
      updateCount("#leetcode-hard", counts.hard);
      document.querySelector("#leetcode-easy-bar").style.width = `${counts.all ? (counts.easy / counts.all) * 100 : 0}%`;
      document.querySelector("#leetcode-medium-bar").style.width = `${counts.all ? (counts.medium / counts.all) * 100 : 0}%`;
      document.querySelector("#leetcode-hard-bar").style.width = `${counts.all ? (counts.hard / counts.all) * 100 : 0}%`;
    } else {
      errors.push("LeetCode totals could not be refreshed.");
    }

    if (data.leetcode && data.solved) renderLeetCodeDetails(data.leetcode, data.solved);
    else errors.push("LeetCode profile details could not be refreshed.");

    if (Array.isArray(data.badges)) renderBadges(data.badges);
    else errors.push("LeetCode badges could not be refreshed.");

    if (Array.isArray(data.certificates)) renderCertificates(data.certificates);
    else errors.push("HackerRank certificates could not be refreshed.");
    if (Array.isArray(data.certificates)) {
      updateCount("#hackerrank-certificate-count", data.certificates.length);
    }

    if (Array.isArray(data.hackerrankProgress)) renderHackerRankProgress(data.hackerrankProgress);
    else errors.push("HackerRank challenge progress could not be refreshed.");

    if (Array.isArray(data.hackerRankSkills)) renderHackerRankSkills(data.hackerRankSkills);
    else errors.push("HackerRank profile skills could not be refreshed.");

    if (data.hackerRankAccount) renderHackerRankAccount(data.hackerRankAccount);
    else errors.push("HackerRank account and domain scores could not be refreshed.");

    if (data.errors && data.errors.leetcode && !errors.includes("LeetCode totals could not be refreshed.")) {
      errors.push("LeetCode profile data could not be refreshed.");
    }
    if (data.errors && data.errors.hackerrank && !errors.includes("HackerRank certificates could not be refreshed.")) {
      errors.push("HackerRank profile data could not be refreshed.");
    }
    if (data.errors && data.errors.hackerrankProgress && !errors.includes("HackerRank challenge progress could not be refreshed.")) {
      errors.push("HackerRank challenge data could not be refreshed.");
    }
    if (data.errors && data.errors.hackerrankSkills && !errors.includes("HackerRank profile skills could not be refreshed.")) {
      errors.push("HackerRank skills could not be refreshed.");
    }
    if (data.errors && data.errors.hackerrankAccount && !errors.includes("HackerRank account and domain scores could not be refreshed.")) {
      errors.push("HackerRank public account data could not be refreshed.");
    }

    const updatedAt = new Date(data.checkedAt);
    if (Number.isNaN(updatedAt.getTime())) throw new Error("The profile service returned an invalid update time.");
    const refreshed = `Public profile data checked at ${updatedAt.toLocaleTimeString()}.`;
    progressStatus.textContent = errors.length ? `${refreshed} ${errors.join(" ")}` : refreshed;
  } catch (error) {
    progressStatus.textContent = `Could not refresh public profile data. ${error.message} Check the profile service and try again.`;
  } finally {
    refreshInProgress = false;
    if (manual) refreshButton.disabled = false;
  }
}

refreshButton.addEventListener("click", () => {
  window.clearTimeout(refreshAnimationTimeout);
  refreshButton.classList.remove("is-spinning");
  void refreshButton.offsetWidth;
  refreshButton.classList.add("is-spinning");
  refreshAnimationTimeout = window.setTimeout(() => {
    refreshButton.classList.remove("is-spinning");
  }, 2000);
  refreshProgress(true);
});
refreshProgress(false);
window.setInterval(() => {
  if (!document.hidden) refreshProgress(false);
}, profileRefreshIntervalMs);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshProgress(false);
});
