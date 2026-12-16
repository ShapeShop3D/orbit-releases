// The page asks GitHub for the newest Orbit release (the same request the app makes) and fills in the
// version, each download's link and size, and the button for this computer. If that fails, every link
// still goes to the release page.
(function () {
  const API = "https://api.github.com/repos/ShapeShop3D/orbit-releases/releases/latest";
  const RELEASES = "https://github.com/ShapeShop3D/orbit-releases/releases/latest";
  const KINDS = {
    "appimage": /\.AppImage$/i,
    "flatpak": /\.flatpak$/i,
    "rpm": /\.rpm$/i,
    "windows-setup": /-windows-x64-setup\.exe$/i,
    "windows-zip": /-windows-x64\.zip$/i,
    "macos-arm64": /-macos-arm64\.dmg$/i,
    "macos-x86_64": /-macos-x86_64\.dmg$/i,
    "source": /-source\.tar\.gz$/i,
  };
  const OS_NAME = { linux: "Linux", windows: "Windows", mac: "macOS" };

  function thisOs() {
    const p = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
    const ua = navigator.userAgent || "";
    if (/Win/i.test(p) || /Windows/i.test(ua)) return "windows";
    if (/Mac/i.test(p) || /Mac OS X/i.test(ua)) return /iPhone|iPad/.test(ua) ? null : "mac";
    if (/Linux|X11|CrOS/i.test(p + ua) && !/Android/i.test(ua)) return "linux";
    return null;
  }
  function size(bytes) {
    if (!bytes) return "";
    const mb = bytes / (1024 * 1024);
    return mb >= 100 ? Math.round(mb) + " MB" : mb.toFixed(mb >= 10 ? 0 : 1) + " MB";
  }
  function pick(assets, kind) {
    const re = KINDS[kind];
    return assets.find((a) => re.test(a.name)) || null;
  }
  function github(url) { return typeof url === "string" && /^https:\/\/github\.com\//.test(url) ? url : null; }

  const os = thisOs();
  const groups = document.querySelectorAll(".dl-group");
  if (os) groups.forEach((g) => g.classList.toggle("yours", g.dataset.os === os));

  const label = document.getElementById("cta-label");
  const meta = document.getElementById("cta-meta");
  const button = document.getElementById("cta-button");
  const note = document.getElementById("cta-note");
  const versionLine = document.getElementById("version-line");
  const other = document.getElementById("cta-other");

  function primaryKind() {
    if (os === "windows") return "windows-setup";
    if (os === "linux") return "appimage";
    return null; // macOS: two architectures, the list below has both
  }

  function applyRelease(r) {
    const version = String(r.tag_name || "").replace(/^v/, "");
    const assets = (r.assets || []).filter((a) => a && typeof a.name === "string").map((a) => ({ name: a.name, size: a.size || 0, url: github(a.browser_download_url) }));
    const date = r.published_at ? new Date(r.published_at) : null;
    versionLine.innerHTML = 'Orbit <span class="v"></span>' + (date ? ", released " + date.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "");
    versionLine.querySelector(".v").textContent = version;
    const page = github(r.html_url) || RELEASES;

    document.querySelectorAll(".dl-list li").forEach((li) => {
      const a = pick(assets, li.dataset.kind);
      const link = li.querySelector(".dl-link");
      if (a && a.url) {
        link.href = a.url;
        link.innerHTML = "Download" + (a.size ? '<span class="size"></span>' : "");
        if (a.size) link.querySelector(".size").textContent = size(a.size);
        link.setAttribute("download", "");
      } else {
        li.classList.add("missing");
        link.href = page;
        link.textContent = "Not in this release";
      }
    });

    const kind = primaryKind();
    const a = kind ? pick(assets, kind) : null;
    if (os === "mac") {
      label.textContent = "Download for macOS";
      meta.textContent = "Orbit " + version + " · choose Apple silicon or Intel below";
      button.href = "#downloads";
      other.hidden = true;
    } else if (a && a.url) {
      label.textContent = "Download for " + OS_NAME[os];
      meta.textContent = "Orbit " + version + " · " + (kind === "appimage" ? "AppImage" : "installer") + (a.size ? " · " + size(a.size) : "");
      button.href = a.url;
      button.setAttribute("download", "");
      note.textContent = kind === "appimage" ? "Also as a Flatpak bundle or an RPM below." : "Prefer not to install? The portable zip is below.";
    } else {
      label.textContent = "Download Orbit";
      meta.textContent = "Orbit " + version + (os ? " · pick your download below" : "");
      button.href = "#downloads";
    }
  }

  function noRelease(reason) {
    versionLine.textContent = reason;
    label.textContent = "Download Orbit";
    meta.textContent = "See the releases on GitHub";
    button.href = RELEASES;
    document.querySelectorAll(".dl-link").forEach((l) => { l.href = RELEASES; });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  fetch(API, { headers: { Accept: "application/vnd.github+json" }, signal: controller.signal })
    .then((res) => {
      clearTimeout(timer);
      if (res.status === 404) throw new Error("none");
      if (!res.ok) throw new Error("http " + res.status);
      return res.json();
    })
    .then((r) => { if (!r || typeof r.tag_name !== "string" || r.draft) throw new Error("none"); applyRelease(r); })
    .catch((e) => noRelease(e.message === "none" ? "The first release is on its way." : "Could not look up the latest version; the links below go to the releases page."));

  // the sky: a few dozen stars, each with its own twinkle
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sky = document.querySelector(".sky");
  if (sky) {
    const frag = document.createDocumentFragment();
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 70; i++) {
      const star = document.createElement("span");
      star.className = "star";
      const size = 1 + Math.round(rnd() * 1.5);
      star.style.left = (rnd() * 100).toFixed(2) + "%";
      star.style.top = (rnd() * 100).toFixed(2) + "%";
      star.style.width = star.style.height = size + "px";
      star.style.setProperty("--t", (2.5 + rnd() * 4).toFixed(2) + "s");
      star.style.setProperty("--d", (-rnd() * 6).toFixed(2) + "s");
      frag.appendChild(star);
    }
    sky.appendChild(frag);
  }

  // sections settle in as they come into view
  const revealed = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    revealed.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.1 });
    revealed.forEach((el) => io.observe(el));
  }

  // the screenshot tilts towards the pointer while it is over the hero
  const frame = document.querySelector(".shot-frame");
  const hero = document.querySelector(".hero");
  if (frame && hero && !reduced && window.matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
      frame.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg");
    }, { passive: true });
    hero.addEventListener("pointerleave", () => { frame.style.removeProperty("--ry"); frame.style.removeProperty("--rx"); });
  }

  // the orbs lean towards the pointer, as the app's backdrop does
  if (!reduced && window.matchMedia("(hover: hover)").matches) {
    const orbs = [document.querySelector(".orb-a"), document.querySelector(".orb-b"), document.querySelector(".orb-c")];
    const depth = [24, 16, 10];
    window.addEventListener("pointermove", (e) => {
      const dx = (e.clientX - innerWidth / 2) / innerWidth;
      const dy = (e.clientY - innerHeight / 2) / innerHeight;
      orbs.forEach((o, i) => { o.style.transform = "translate(" + (dx * depth[i]) + "px, " + (dy * depth[i]) + "px)"; });
    }, { passive: true });
  }
})();
