"use strict";
const one = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
if (location.hostname === "jglulab.github.io") {
  const script = document.createElement("script");
  script.src = "/asset/shared.js";
  document.head.append(script);
}
const menu = one(".menu");
const header = one(".site-header");
const pin = one("#pin-nav");
const pinKey = "mvas.mit-new.pin-navigation";
function applyPin(value) {
  pin.checked = value;
  document.documentElement.classList.toggle("nav-pinned", value);
}
let pinned = false;
try { pinned = localStorage.getItem(pinKey) === "on"; } catch { /* Storage is optional. */ }
applyPin(pinned);
pin.addEventListener("change", () => {
  applyPin(pin.checked);
  try { localStorage.setItem(pinKey, pin.checked ? "on" : "off"); } catch { /* Keep the choice for this page. */ }
});
header.querySelector("nav").addEventListener("click", e => {
  if (e.target.closest("a")) setMenu(false);
});
function setMenu(open) {
  menu.setAttribute("aria-expanded", open);
  one("nav").classList.toggle("open", open);
}
menu.onclick = () => setMenu(!one("nav").classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!e.target.closest("header")) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && one("nav").classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
function updateTop() {
  one(".up").hidden = scrollY < 500;
  header.classList.toggle("scrolled", scrollY > 40);
}
addEventListener("scroll", updateTop, { passive: true });
updateTop();

const reel = one(".carousel");
if (reel) {
  const slides = all(".slide"),
    dots = all(".dots button"),
    controls = one(".reel-controls"),
    current = one(".count span"),
    pause = one(".pause");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let selected = 0,
    pending,
    timer,
    paused = reduced.matches,
    hover = false,
    start;
  function schedule() {
    clearInterval(timer);
    pause.textContent = paused ? "▶" : "Ⅱ";
    pause.setAttribute("aria-pressed", paused);
    if (
      !paused &&
      !hover &&
      !document.hidden &&
      !reel.querySelector(".caption a:focus")
    ) {
      timer = setInterval(() => {
        if (!pending) go(selected + 1, true);
      }, 5000);
    } else if (pending?.automatic) {
      cancelPending();
    }
  }
  function cancelPending() {
    pending?.controller.abort();
    pending = null;
  }
  function go(index, automatic = false) {
    cancelPending();
    const next = (index + slides.length) % slides.length;
    if (next === selected) return;
    // Switch the image, title and counter together, even on a slow connection.
    const image = slides[next].querySelector("img");
    if (!image.complete) {
      const controller = new AbortController();
      pending = { controller, automatic };
      const options = { once: true, signal: controller.signal };
      image.addEventListener("load", () => go(next, automatic), options);
      image.addEventListener("error", cancelPending, options);
      image.fetchPriority = "high";
      return;
    }
    if (!image.naturalWidth) return;
    slides.forEach((slide, i) => {
      slide.inert = i !== next;
      dots[i].setAttribute("aria-pressed", i === next);
    });
    current.textContent = next + 1;
    selected = next;
    schedule();
  }
  dots.forEach((btn, i) => (btn.onclick = () => go(i)));
  one(".prev").onclick = () => go(selected - 1);
  one(".next").onclick = () => go(selected + 1);
  pause.onclick = () => {
    paused = !paused;
    schedule();
  };
  controls.onmouseenter = () => {
    hover = matchMedia("(hover:hover)").matches;
    schedule();
  };
  controls.onmouseleave = () => {
    hover = false;
    schedule();
  };
  // Keep the broad side targets without covering the caption or navigation.
  reel.addEventListener("click", e => {
    if (!e.target.closest(".slide img") || e.detail === 0) return;
    const edge = reel.clientWidth <= 768 ? 54 : 76;
    if (e.clientX < edge) go(selected - 1);
    else if (e.clientX > reel.clientWidth - edge) go(selected + 1);
  });
  reel.onfocusin = schedule;
  reel.onfocusout = () => setTimeout(schedule);
  reel.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      go(selected + (e.key === "ArrowLeft" ? -1 : 1));
    }
  };
  reel.ontouchstart = (e) => {
    start = e.touches[0];
    clearInterval(timer);
  };
  reel.ontouchend = (e) => {
    const end = e.changedTouches[0],
      dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(40, Math.abs(end.clientY - start.clientY)))
      go(selected - Math.sign(dx));
    schedule();
  };
  reel.ontouchcancel = schedule;
  document.addEventListener("visibilitychange", schedule);
  schedule();
}
const toggle = one(".toggle");
if (toggle) {
  toggle.onclick = () =>
    toggle.setAttribute(
      "aria-expanded",
      toggle.getAttribute("aria-expanded") === "false",
    );
  const items = all(".item"),
    controls = one(".controls"),
    search = one("input[type=search]");
  const entries = items.map((item) => [item, item.textContent.toLowerCase()]);
  const filters = all("select:not([name=sort])");
  function refine() {
    const q = search.value.trim().toLowerCase();
    for (const [item, text] of entries) {
      item.hidden =
        !text.includes(q) ||
        filters.some((f) => f.value && item.dataset[f.name] !== f.value);
    }
    for (const section of all(".group")) {
      section.hidden = !section.querySelector(".item:not([hidden])");
    }
    one(".empty").hidden = items.some((item) => !item.hidden);
  }
  controls.oninput = refine;
  const sort = one("[name=sort]");
  if (sort)
    sort.onchange = () => {
      const key = sort.value.replace("-", ""),
        sign = sort.value.startsWith("-") ? -1 : 1;
      for (const group of all(".members")) {
        const list = [...group.children];
        list.sort((a, b) =>
          key
            ? sign * a.dataset[key].localeCompare(b.dataset[key])
            : a.dataset.index - b.dataset.index,
        );
        group.append(...list);
      }
    };
  refine();
}
function showPaper() {
  const paper = document.getElementById(location.hash.slice(1));
  if (paper?.matches(".paper")) paper.querySelector("details").open = true;
}
showPaper();
addEventListener("hashchange", showPaper);
if (
  ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname) ||
  location.protocol === "file:"
) {
  for (const video of all("video[data-local]")) {
    video.onloadedmetadata = () => {
      video.hidden = false;
      video.previousElementSibling.hidden = true;
    };
    video.onerror = () => {
      video.hidden = true;
      video.previousElementSibling.hidden = false;
    };
    video.src = video.dataset.local;
  }
}
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const e of entries)
      if (e.isIntersecting) {
        e.target.classList.add("reveal");
        observer.unobserve(e.target);
      }
  });
  all(".item,.copy").forEach((el) => observer.observe(el));
}
