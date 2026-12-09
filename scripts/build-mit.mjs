// Optional authoring step. Deploy the checked-in HTML directly, without Node.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function save(file, html) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html + "\n");
}
const sources = read("htmls/publications.json");
const enNames = new Map(
  read("data/en/people.json").map((p) => [p.slug, p.name]),
);
const bar = '<div class="line" aria-hidden="true"></div>';
for (const lang of ["zh", "en"]) {
  const en = lang === "en",
    t = (zh, eng) => (en ? eng : zh),
    prefix = en ? "en/" : "";
  const data = (name) => read(`data/${lang}/${name}.json`);
  const site = data("site"),
    people = data("people"),
    join = data("join"),
    news = data("news");
  const projects = data("projects").sort(
    (a, b) =>
      Number(b.slug === "bipedal-robot") - Number(a.slug === "bipedal-robot"),
  );
  const labels = {
    "": t("首页", "Home"),
    team: t("团队成员", "People"),
    research: t("研究项目", "Research"),
    publications: t("论文成果", "Publications"),
    join: t("加入我们", "Join Us"),
    about: t("关于我们", "About"),
    news: t("实验室动态", "News"),
    talks: t("学术报告", "Talks"),
    software: t("开源软件", "Software"),
    teaching: t("教学", "Teaching"),
    blog: t("博客", "Blog"),
  };
  const main = ["", "team", "research", "publications", "join"];
  const url = (path) => (path ? path + "/" : "");
  const email = (addr) => `<a href="mailto:${esc(addr)}">${esc(addr)}</a>`;
  function page(path, body, title = labels[path]) {
    const dir = prefix + url(path),
      root = "../".repeat(dir.split("/").length - 1) || "./";
    const base = root + prefix,
      section = path.startsWith("projects/") ? "research" : path.split("/")[0];
    const link = (k) =>
      `<a href="${base}${url(k)}"${section === k ? ' aria-current="page"' : ""}>${labels[k]}</a>`;
    const other = root + (en ? "" : "en/") + url(path);
    const version = ["team", "research", "publications"].includes(path) ? "?v=20261209-directory-filters" : "?v=20261209-pin";
    const primaryNav = ["", "about", "team", "research", "publications", "news", "join"];
    const contact = t("联系我们", "Contact");
    const output = `<!doctype html>
<html lang="${t("zh-CN", "en")}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · MVAS Lab</title>
<meta name="description" content="${esc(site.labName + " · " + site.tagline)}">
<link rel="alternate" hreflang="${t("en", "zh-CN")}" href="${other}">
<link rel="icon" href="${root}images/lab_logo_img.png">
<link rel="stylesheet" href="${root}assets/mit.css${version}"><script defer src="${root}assets/mit.js${version}"></script>
</head>
<body class="${section || "home"}" id="top">
<header class="site-header"><div class="toolbar">
<a class="brand" href="${base}"><img src="${root}images/lab_logo_img.png" alt=""><span><strong>SJTU <b>MVAS</b></strong><span class="full-name">${site.labName}</span><span class="short-name">${t("机器视觉与自主系统实验室","MVAS Lab")}</span></span></a>
<div class="utility"><a href="${site.university.url}">${site.university.name}</a><a href="#contact">${contact}</a></div>
<nav id="nav" aria-label="${t("主导航", "Main navigation")}">
<div class="primary">${primaryNav.map(link).join("")}</div>
<div class="more">${Object.keys(labels).filter(k => !primaryNav.includes(k)).map(link).join("")}<a href="#contact">${contact}</a>
<label class="pin-option"><input type="checkbox" role="switch" id="pin-nav">${t("固定导航栏", "Pin navigation")}</label></div>
</nav>
<a class="lang" href="${other}" lang="${t("en", "zh-CN")}">${t("EN", "中文")}</a>
<button class="menu" aria-controls="nav" aria-expanded="false" aria-label="${t("菜单", "Menu")}"><span aria-hidden="true"></span></button>
</div></header>
<main>${body.replaceAll("ROOT/", root).replaceAll("BASE/", base)}</main>
<footer id="contact"><img loading="lazy" src="${root}images/map3D.jpeg" alt="">
<h2>${t("联系方式", "Contact")}</h2>
<address><div><a href="${site.university.url}">${site.university.name}</a><br>${site.department}<br>${site.address}</div>
<div>MVAS Lab<br>${email(site.email)}</div></address>
<div class="extra">${Object.keys(labels)
      .filter((k) => !main.includes(k))
      .map(link)
      .join("")}</div></footer>
<a class="up" href="#top" hidden aria-label="${t("返回顶部", "Back to top")}">⌃</a>
</body></html>`;
    save(dir + "index.html", output);
  }
  const learn = t("了解更多", "Learn More");
  const intro = `<p>${join.intro}</p><p>${join.roles.join(t("、", " · "))}</p>
<p>${t("请将以下材料发送至", "Send the following to")} ${email(join.contact)}</p>
<ul>${join.materials.map((v) => `<li>${v}</li>`).join("")}</ul>`;
  const slides = [
    { title: t("实验室合照", "Lab Group Photo"), cover: "images/lab-group-original.jpg", photo: "合照2" },
    { title: t("擂主合影", "Challenge Cup Champions"), cover: "images/champions-original.jpg", photo: "擂主合影" },
    ...projects,
  ];
  const projectURL = (p) => "BASE/projects/" + p.slug + "/";
  page(
    "",
    `<section class="carousel" tabindex="0" aria-label="${t("科研项目与合影", "Research and group photos")}">
<div class="track">${slides
      .map(
        (p, i) => `<article class="slide" ${i ? "inert" : ""}>
<img ${p.photo ? `data-photo="${p.photo}" ` : ""}src="ROOT/${p.cover}" alt="${p.title}" fetchpriority="${i ? "low" : "high"}">
<div class="caption"><h1>${p.title}</h1>${p.photo ? "" : `<a class="project-link" href="${projectURL(p)}">${learn} <span aria-hidden="true">→</span></a>`}</div></article>`,
      )
      .join("\n")}</div>
<div class="reel-controls">
<div class="dots">${slides.map((p, i) => `<button aria-label="${p.title}" aria-pressed="${!i}"></button>`).join("")}</div>
<button class="prev" aria-label="${t("上一个", "Previous")}"></button><button class="next" aria-label="${t("下一个", "Next")}"></button>
<div class="count" aria-hidden="true"><span>1</span> / ${slides.length}</div>
<button class="pause" aria-label="${t("暂停或继续播放", "Pause or play")}" aria-pressed="false">Ⅱ</button></div></section>
<section class="bulletin" aria-labelledby="headlines">
<h2 id="headlines">${labels.news}</h2>
<div class="headlines">
<article class="award" id="lu-elsevier-2025">
<a href="ROOT/posters/lu-elsevier-2025.png"><img width="960" height="1639" loading="lazy" src="ROOT/posters/lu-elsevier-2025.png" alt="Junguo Lu · Elsevier 2025"/></a>
<div><p>${t("2025 · 控制科学与工程", "2025 · Control Science and Engineering")}</p><h3>${t("卢俊国教授连续十年入选爱思唯尔“中国高被引学者”榜单", "Prof. Junguo Lu named a Highly Cited Chinese Researcher by Elsevier for ten consecutive years")}</h3><a href="https://mp.weixin.qq.com/s/w2corZSSD8DJ8KGdBv1_SA">${t("阅读原文 ↗", "Read the announcement ↗")}</a></div></article>
<div class="dispatches">${news.slice(0, 3).map(n => `<a href="BASE/news/${n.slug}/"><time datetime="${n.date}">${n.date.replaceAll("-", ".")}</time>${esc(n.title)}</a>`).join("")}
<a class="archive" href="BASE/news/">${t("更多动态", "All news")} →</a></div></div></section>
<section class="intro"><h2>${t("想加入我们的研究吗？", "Interested in working with us?")}</h2>
<div class="copy"><p>${site.labName} · ${site.department}</p><p>${site.tagline}</p>${intro}</div>
<a class="cta" href="BASE/join/">${learn}</a></section>
`,
  );
  const hero = (
    title,
    text,
    img,
  ) => `<section class="hero"><img src="ROOT/${img}" alt=""><div><h1>${esc(title)}</h1>${bar}</div>
<p>${esc(text)}</p><a href="#results" aria-label="${t("浏览内容", "Explore")}"></a></section>`;
  const refine = t("筛选结果", "Refine Results"),
    search = t("搜索", "Search");
  function select(label, key, options) {
    return `<label>${label}<select name="${key}">${Object.entries(options)
      .map(([v, name]) => `<option value="${v}">${name}</option>`)
      .join("")}</select></label>`;
  }
  function filters(fields = "") {
    return `<section id="results" class="filters"><button class="toggle" aria-expanded="false">${refine}</button>
<div class="controls"><h2>${refine}</h2>${fields}<label class="search">${fields ? search : ""}<input type="search" aria-label="${search}" placeholder="${search}…"></label></div></section>
<p class="empty" role="status" hidden>${t("没有匹配项，请调整筛选条件。", "No matches. Try changing your filters.")}</p>`;
  }
  page(
    "research",
    hero(
      labels.research,
      t(
        "从道路清扫、双足行走到水面航行，我们研究机器人如何感知环境、规划路径并自主运动。",
        "From road sweeping and bipedal walking to marine navigation, we study how robots perceive their surroundings, plan paths and move autonomously.",
      ),
      projects[1].cover,
    ) +
      filters() +
      `<section class="rows">${projects
        .map(
          (p) => `<article class="project item">
<a href="${projectURL(p)}"><img src="ROOT/${p.cover}" alt="${p.title}"></a>
<div><h2><a href="${projectURL(p)}">${p.title}</a></h2><p>${p.summary} ${p.approach}</p>
<a class="cta" href="${projectURL(p)}">${t("阅读文章", "Read Article")}</a></div></article>`,
        )
        .join("\n")}</section>`,
  );
  for (const p of projects) {
    page(
      "projects/" + p.slug,
      `<article class="article"><a href="BASE/research/">← ${labels.research}</a>
<h1>${p.title}</h1><p>${p.summary}</p>
<figure><img src="ROOT/${p.cover}" alt="${p.title}"><video hidden controls preload="metadata" playsinline poster="ROOT/${p.cover}" data-local="ROOT/${p.video}"></video>
<figcaption>${p.title} · ${t("演示视频仅供本地播放", "Demo video available locally")}</figcaption></figure>
<h2>${t("研究挑战", "Research challenge")}</h2><p>${p.challenge}</p>
<h2>${t("研究方法", "Approach")}</h2><p>${p.approach}</p><p>${p.tags.join(" · ")}</p>
${p.slug === "auto-sweeper" ? `<a href="BASE/publications/#paper-1">${sources[0].title_en}</a>` : ""}</article>`,
      p.title,
    );
  }
  const all = t("全部", "All");
  const groups = [...new Set(people.map((p) => p.group))];
  const status = select(t("成员状态", "Member Status"), "status", {
    "": all,
    current: t("在组", "Current"),
    former: t("校友", "Former"),
  });
  const sort = select(t("排序", "Sort By"), "sort", {
    "": t("默认", "None"),
    first: t("名 A–Z", "First Name A–Z"),
    "-first": t("名 Z–A", "First Name Z–A"),
    last: t("姓 A–Z", "Last Name A–Z"),
    "-last": t("姓 Z–A", "Last Name Z–A"),
  });
  page(
    "team",
    hero(
      labels.team,
      t(
        "我们是上海交通大学机器视觉与自主系统实验室的教师、研究人员与学生。",
        "Our faculty, researchers and students work together on machine vision and autonomous systems at Shanghai Jiao Tong University.",
      ),
      "images/challenge-cup-2026.webp",
    ) +
      filters(status + sort) +
      groups
        .map(
          (
            g,
          ) => `<section class="group"><h2>${g}</h2>${bar}<div class="members">
${people
  .filter((p) => p.group === g)
  .map((p, i) => {
    const names = enNames.get(p.slug).split(" ");
    return `<article class="person item" data-status="${["校友", "Alumni"].includes(g) ? "former" : "current"}" data-first="${esc(names[0])}" data-last="${esc(names.at(-1))}" data-index="${i}">
<img loading="lazy" src="ROOT/${p.photo}" alt="${esc(p.name)}"><h3>${esc(p.name)}</h3><p>${esc(p.role)}</p>
${p.email ? email(p.email) : ""}${["homepage", "scholar", "github"]
      .filter((k) => p[k])
      .map((k) => `<a href="${esc(p[k])}">${k}</a>`)
      .join(" ")}</article>`;
  })
  .join("\n")}</div></section>`,
        )
        .join("\n"),
  );

  const seen = new Set();
  const papers = [
    ...sources,
    ...data("publications").map((p) => ({
      ...p,
      title_en: p.title,
      authors: p.summary,
    })),
  ].filter((p) => {
    if (!p.doi) return true;
    const id = p.doi.trim().toLowerCase();
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  const years = [...new Set(papers.map((p) => p.year))].sort((a, b) => b - a);
  const year = `<label>${t("年份", "Year")}<select name="year"><option value="">${all}</option>${years.map((y) => `<option>${y}</option>`).join("")}</select></label>`;
  const types = select(t("出版类型", "Publication Type"), "type", {
    "": all,
    journal: t("期刊", "Journal"),
    conference: t("会议", "Conference"),
  });
  page(
    "publications",
    hero(
      labels.publications,
      t(
        "机器视觉与自主系统实验室的期刊论文与会议论文。",
        "Journal articles and conference papers from the Machine Vision and Autonomous Systems Laboratory.",
      ),
      "posters/marine_navigation.png",
    ) +
      filters(year + types) +
      `<section class="rows">${papers
        .map((p, i) => {
          const kind =
            /conference|symposium|workshop|proceedings of the \d|congress|annual meeting|会议/i.test(
              p.venue,
            )
              ? "conference"
              : "journal";
          const title = esc(en ? p.title_en : p.title_zh || p.title_en);
          const doi = p.doi
            ? `<a href="https://doi.org/${esc(p.doi)}">DOI · ${esc(p.doi)}</a>`
            : "";
          const bib = `@misc{mvas${i + 1},
  title = {${title}},
  author = {{${esc(p.authors)}}},
  year = {${p.year}},
  journal = {${esc(p.venue)}}${p.doi ? ",\n  doi = {" + esc(p.doi) + "}" : ""}
}`;
          return `<article class="paper item" id="paper-${i + 1}" data-type="${kind}" data-year="${p.year}">
<details><summary>${title}</summary><div>${doi}<pre>${bib}</pre></div></details>
<p>${esc(p.authors)} (${p.year}). <i>${esc(p.venue)}</i></p></article>`;
        })
        .join("\n")}</section>`,
  );
  const article = (k, body) =>
    page(k, `<article class="article"><h1>${labels[k]}</h1>${body}</article>`);
  article(
    "join",
    `<img src="ROOT/images/challenge-cup-2026.webp" alt="${labels.team}"><h2>${join.title}</h2>${intro}`,
  );
  article(
    "about",
    `<h2>${site.labName}</h2><p>${site.tagline}</p><p>${site.department}<br>${site.address}</p>
<img src="ROOT/images/challenge-cup-2026.webp" alt="${labels.team}"><a href="BASE/join/">${join.title}</a>`,
  );
  article(
    "news",
    news
      .map(
        (n) =>
          `<h2><a href="BASE/news/${n.slug}/">${n.title}</a></h2><time>${n.date}</time><p>${n.summary}</p>`,
      )
      .join(""),
  );
  for (const n of news)
    page(
      "news/" + n.slug,
      `<article class="article"><a href="BASE/news/">← ${labels.news}</a><h1>${n.title}</h1><time>${n.date}</time> · ${n.category}<p>${n.summary}</p><img src="ROOT/${n.cover}" alt="MVAS Lab"></article>`,
      n.title,
    );
  for (const k of ["blog", "talks", "teaching", "software"])
    article(k, t("暂无公开条目。", "No public entries yet."));
  function redirect(file, to) {
    save(
      file,
      `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${to}"><a href="${to}">MVAS Lab</a>`,
    );
  }
  redirect("index_" + lang + ".html", prefix || "./");
  redirect(prefix + "people/index.html", "../team/");
  for (const k of ["team", "research", "project", "publications", "join"])
    redirect(
      "htmls/" + k + "_" + lang + ".html",
      "../" + prefix + url(k === "project" ? "research" : k),
    );
  console.log(
    lang,
    people.length,
    "people,",
    papers.length,
    "papers,",
    projects.length,
    "projects,",
    news.length,
    "news",
  );
}
