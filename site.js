/* PROJECT HELA — loads site-data.json (pushed by Claude Code) into stats + feed.
   Falls back to embedded data if fetch fails (file:// preview, first deploy). */

(function () {
  const FALLBACK = {
    updated: "2026-07-05T23:30:00-05:00",
    status: { online: true, state: "IDLE", uptime_hours: 41, memory_count: 1287, api_spend_today_usd: 3.84 },
    feed: [],
  };

  function fmtDate(iso) {
    const d = new Date(iso + (iso.length === 10 ? "T12:00:00" : ""));
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function renderStats(data) {
    const s = data.status || {};
    const el = (id) => document.getElementById(id);
    if (el("stat-online")) {
      el("stat-online").innerHTML =
        '<span class="pulse' + (s.online ? "" : " off") + '"></span>' + (s.online ? "ONLINE" : "OFFLINE");
    }
    if (el("stat-state")) el("stat-state").textContent = s.state || "—";
    if (el("stat-memory")) el("stat-memory").textContent = (s.memory_count ?? 0).toLocaleString();
    if (el("stat-spend")) el("stat-spend").textContent = "$" + Number(s.api_spend_today_usd ?? 0).toFixed(2);
    if (el("stat-updated") && data.updated) {
      el("stat-updated").textContent = "LAST SYNC · " + new Date(data.updated).toLocaleString("en-US", {
        month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
      });
    }
  }

  function renderFeed(data, limit) {
    const feedEl = document.getElementById("feed");
    if (!feedEl || !data.feed) return;
    const entries = limit ? data.feed.slice(0, limit) : data.feed;
    feedEl.innerHTML = entries
      .map(
        (e) => `
      <article class="entry">
        <div class="date tele">${fmtDate(e.date)}</div>
        <div>
          <h3><span class="mark">${e.mark}</span>${e.title}</h3>
          <p>${e.body}</p>
          <div class="tags">${(e.tags || []).map((t) => `<span class="tag">${t}</span>`).join("")}</div>
        </div>
      </article>`
      )
      .join("");
  }

  fetch("site-data.json", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .catch(() => FALLBACK)
    .then((data) => {
      renderStats(data);
      renderFeed(data, document.body.dataset.feedLimit ? Number(document.body.dataset.feedLimit) : null);
    });
})();
