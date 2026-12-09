import { loadJson, normalizeLinks, showPageError, validateCollection } from './data-client.js';
import { filterPublications } from './publication-filter.js';
import { picture, renderSiteShell } from './site-shell.js';

const main = () => document.querySelector('#page-main');
const language = () => document.body.dataset.lang === 'en' ? 'en' : 'zh';
const copy = (zh, en) => language() === 'zh' ? zh : en;
const escape = (value = '') => String(value).replace(/[&<>'"]/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
}[character]));

function rootPath() {
  const root = new URL('../../', import.meta.url).pathname;
  return new URL('.', window.location.href).pathname === root ? '' : '../';
}

async function dataset(name) {
  return loadJson(`${rootPath()}data/${language()}/${name}.json`);
}

/** Project pages are static shells; the legacy ?project= route still works. */
function projectSlug() {
  return document.body.dataset.project
    || new URLSearchParams(window.location.search).get('project')
    || new URLSearchParams(window.location.search).get('slug');
}

function projectHref(slug) {
  return `${rootPath()}htmls/project-${slug}_${language()}.html`;
}

const posterWebp = (slug) => `assets/img/poster-${slug}.webp`;
const portraitWebp = (slug) => `assets/img/team/${slug}.webp`;

function setMeta(name, content) {
  let tag = document.querySelector(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    document.head.append(tag);
  }
  tag.setAttribute('content', content);
}

function eyebrow(index, label) {
  return `<p class="eyebrow"><b>${index}</b>${escape(label)}</p>`;
}

/* ------------------------------------------------------------------ home */

function projectPlate(project, index) {
  return `<article class="plate">
    <a class="plate__frame" href="${projectHref(project.slug)}" aria-label="${escape(project.title)}">
      <span class="plate__no">${String(index + 1).padStart(2, '0')}</span>
      ${picture({ webp: posterWebp(project.slug), src: project.cover, root: rootPath(), alt: '', width: 1400, height: 900 })}
    </a>
    <h3 class="plate__title"><a href="${projectHref(project.slug)}">${escape(project.title)}</a></h3>
    <p class="plate__summary">${escape(project.summary)}</p>
    ${(project.tags || []).length ? `<ul class="tags">${project.tags.map((tag) => `<li>${escape(tag)}</li>`).join('')}</ul>` : ''}
  </article>`;
}

function paperRow(paper, papersHref) {
  const href = normalizeLinks(paper)[0]?.href || papersHref;
  const external = href.startsWith('http');
  return `<li class="pub">
    <p class="pub__year">${escape(paper.year)}</p>
    <div>
      <h3 class="pub__title"><a href="${escape(href)}"${external ? ' target="_blank" rel="noreferrer"' : ''}>${escape(paper.title)}</a></h3>
      <p class="pub__meta">${escape(paper.venue || '')}</p>
    </div>
  </li>`;
}

async function renderHome() {
  const [site, projects, news, publications] = await Promise.all([
    dataset('site'), dataset('projects'), dataset('news'), publicationRecords(),
  ]);
  validateCollection('projects', projects);
  validateCollection('news', news);

  const latestNews = [...news].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const photos = [
    [2, '团队合照', 'Team photo'],
    [0, '擂主合影', 'Award group photo'],
    [1, '比赛现场（一）', 'At the competition (1)'],
    [3, '比赛现场（二）', 'At the competition (2)'],
    [4, '团队合照（二）', 'Team photo (2)'],
  ];
  const sharedNames = ['擂主合影', '现场照片1', '合照1', '现场照片2', '合照2'];
  const slides = photos.map(([id, zh, en]) => ({
    title: copy(`2026 挑战杯 · ${zh}`, `2026 Challenge Cup · ${en}`),
    cover: `assets/cup-2026/${id}.webp`,
    shared: `/asset/日常新闻/2026挑战杯/网页/${sharedNames[id]}.webp`,
  }));

  const papersHref = `${rootPath()}htmls/publications_${language()}.html`;
  const latestPapers = publications.slice(0, 3);

  main().innerHTML = `
  <section class="hero" aria-label="${copy('实验室简介', 'About the laboratory')}">
    <div class="hero__media"><img id="hero-image" alt="" width="1280" height="960" fetchpriority="high"></div>
    <div class="hero__panel">
      <div class="hero__copy">
        <p class="hero__kicker">${escape(site.department || '')}</p>
        <h1>${escape(site.tagline || site.labName || '')}</h1>
        <p class="hero__lead">${copy(
    '我们研究机器视觉、机器人感知与自主控制，把算法做成能够在道路、楼梯与水面运行的完整系统。',
    'We work on machine vision, robot perception, and autonomous control — turning algorithms into complete systems that run on roads, on stairs, and on the water.',
  )}</p>
        <div class="hero__actions">
          <a class="btn" href="${rootPath()}htmls/research_${language()}.html">${copy('查看研究方向', 'Explore research')} <span aria-hidden="true">→</span></a>
          <a class="link-quiet" href="${rootPath()}htmls/team_${language()}.html">${copy('认识团队', 'Meet the team')}</a>
        </div>
      </div>
    </div>
    <div class="hero__nav">
      <p class="hero__counter"><b id="hero-index">01</b> / ${String(slides.length).padStart(2, '0')} · <span id="hero-caption"></span></p>
      <button class="hero__step" type="button" data-prev aria-label="${copy('上一张', 'Previous photo')}">‹</button>
      <button class="hero__step" type="button" data-next aria-label="${copy('下一张', 'Next photo')}">›</button>
    </div>
  </section>

  <section class="section" id="research">
    <div class="shell">
      <div class="section__head">
        <div>
          ${eyebrow('01', copy('研究方向', 'Research'))}
          <h2>${copy('在真实环境中验证的自主系统', 'Autonomous systems, validated in the physical world')}</h2>
        </div>
        <p class="lede">${copy(
    '从地面道路、双足运动到水面航行，我们把感知、决策与控制串成可部署的闭环，而不是只停留在数据集上的指标。',
    'From road vehicles and bipedal locomotion to marine navigation, we connect perception, decisions, and control into deployable loops rather than benchmark numbers.',
  )}</p>
      </div>
      <div class="plate-grid">${projects.map(projectPlate).join('')}</div>
    </div>
  </section>

  <section class="section section--paper" id="publications">
    <div class="shell">
      <div class="section__head">
        <div>
          ${eyebrow('02', copy('学术成果', 'Publications'))}
          <h2>${copy('从 2001 年至今的研究轨迹', 'A research record since 2001')}</h2>
        </div>
        <p class="lede">${copy(
    `按年份归档的 ${publications.length} 篇论文，DOI、PDF 与代码一步可达。`,
    `${publications.length} publications archived by year, each with DOI, PDF, and code where available.`,
  )}</p>
      </div>
      <div class="preview-split">
        <div class="preview-split__rail">
          <h3>${copy('最近发表', 'Latest')}</h3>
          <p>${copy('完整列表按年份分组，可直接跳到某个阶段。', 'The full list is grouped by year and can be jumped into directly.')}</p>
          <a class="text-link" href="${papersHref}">${copy('全部成果', 'All publications')}</a>
        </div>
        <ol class="news">${latestPapers.map((paper) => paperRow(paper, papersHref)).join('')}</ol>
      </div>
    </div>
  </section>

  <section class="section" id="news">
    <div class="shell">
      <div class="section__head">
        <div>
          ${eyebrow('03', copy('实验室动态', 'News'))}
          <h2>${copy('近期动态', 'Latest updates')}</h2>
        </div>
      </div>
      <div class="news" style="margin-top:2rem">${latestNews.map((item) => `<article class="news__item"><time datetime="${escape(item.date)}">${escape(item.date.slice(0, 7))}</time><div><h3>${escape(item.title)}</h3><p>${escape(item.summary)}</p></div></article>`).join('')}</div>
    </div>
  </section>

  <section class="cta" id="join">
    <div class="shell cta__inner">
      <div>
        ${eyebrow('04', copy('加入我们', 'Join us'))}
        <h2>${copy('把研究做成能跑的东西', 'Turn research into real systems')}</h2>
        <p>${copy('如果你对机器视觉、机器人或自主系统有具体的问题想解决，而不是只想修一门课，欢迎来谈谈。', 'If you have a concrete question about vision, robotics, or autonomous systems that you want to solve, come and talk.')}</p>
      </div>
      <div class="cta__action">
        <a class="btn" href="${rootPath()}htmls/join_${language()}.html">${copy('了解招募信息', 'See opportunities')} <span aria-hidden="true">→</span></a>
        <a class="cta__mail" href="mailto:${escape(site.email || '')}">${escape(site.email || '')}</a>
      </div>
    </div>
  </section>`;

  const heroImage = document.querySelector('#hero-image');
  const heroIndex = document.querySelector('#hero-index');
  const heroCaption = document.querySelector('#hero-caption');
  let index = 0;
  const show = (offset) => {
    index = (index + offset + slides.length) % slides.length;
    const slide = slides[index];
    const local = rootPath() + slide.cover;
    heroImage.onerror = null;
    if (slide.shared && location.hostname === 'jglulab.github.io') {
      heroImage.onerror = () => { heroImage.onerror = null; heroImage.src = local; };
      heroImage.src = slide.shared;
    } else {
      heroImage.src = local;
    }
    heroImage.alt = slide.title;
    heroIndex.textContent = String(index + 1).padStart(2, '0');
    heroCaption.textContent = slide.title;
  };
  document.querySelector('[data-prev]').addEventListener('click', () => show(-1));
  document.querySelector('[data-next]').addEventListener('click', () => show(1));
  show(0);
}

/* -------------------------------------------------------------- research */

async function renderResearch() {
  const projects = validateCollection('projects', await dataset('projects'));
  const tags = [...new Set(projects.flatMap((project) => project.tags || []))];

  const entry = (project) => `<article class="entry">
    <a class="entry__media" href="${projectHref(project.slug)}" aria-label="${escape(project.title)}">
      ${picture({ webp: posterWebp(project.slug), src: project.cover, root: rootPath(), alt: '', width: 1400, height: 900 })}
    </a>
    <div>
      <h2 class="entry__title"><a href="${projectHref(project.slug)}">${escape(project.title)}</a></h2>
      <p class="entry__summary">${escape(project.summary)}</p>
      ${(project.tags || []).length ? `<ul class="tags">${project.tags.map((tag) => `<li>${escape(tag)}</li>`).join('')}</ul>` : ''}
    </div>
  </article>`;

  const list = (records) => records.length
    ? records.map(entry).join('')
    : `<div class="empty" role="status"><strong>${copy('这个方向下暂无项目', 'No projects in this direction yet')}</strong>${copy('换一个标签，或查看全部研究方向。', 'Try another tag, or view every project.')}</div>`;

  main().innerHTML = `
    <div class="page-wrap">
      <div class="page-masthead">
        <div>
          ${eyebrow('01', copy('研究方向', 'Research'))}
          <h1>${copy('从感知到行动的闭环系统', 'Closed-loop systems from perception to action')}</h1>
        </div>
        <p class="lede">${copy('我们围绕机器视觉、机器人与自主系统构建能够进入真实场景的研究平台。', 'We build research platforms in machine vision, robotics, and autonomous systems that can enter real settings.')}</p>
      </div>
      <div class="filter-tags" role="group" aria-label="${copy('研究方向筛选', 'Research tag filter')}">
        <button type="button" data-tag="" aria-pressed="true">${copy('全部', 'All')}</button>
        ${tags.map((tag) => `<button type="button" data-tag="${escape(tag)}" aria-pressed="false">${escape(tag)}</button>`).join('')}
      </div>
      <p class="result-count" id="research-count" aria-live="polite"></p>
      <div class="stack-list" id="research-list"></div>
    </div>`;

  const apply = (tag) => {
    const records = tag ? projects.filter((project) => (project.tags || []).includes(tag)) : projects;
    document.querySelector('#research-list').innerHTML = list(records);
    document.querySelector('#research-count').textContent = copy(
      `显示 ${records.length} 个项目，共 ${projects.length} 个`,
      `Showing ${records.length} of ${projects.length} projects`,
    );
  };

  document.querySelectorAll('[data-tag]').forEach((button) => button.addEventListener('click', () => {
    document.querySelectorAll('[data-tag]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    apply(button.dataset.tag);
  }));
  apply('');
}

/* ---------------------------------------------------------------- project */

async function renderProject() {
  const projects = validateCollection('projects', await dataset('projects'));
  const slug = projectSlug();
  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    main().innerHTML = `<div class="page-wrap">
      <p class="eyebrow"><b>404</b>${copy('未找到', 'Not found')}</p>
      <h1>${copy('未找到该项目', 'Project not found')}</h1>
      <p class="lede" style="margin-top:1rem">${copy('该项目链接可能已失效。', 'This project link may be out of date.')}</p>
      <p class="project-back"><a class="btn btn--quiet" href="${rootPath()}htmls/research_${language()}.html">${copy('返回研究页', 'Back to research')}</a></p>
    </div>`;
    return;
  }

  const links = normalizeLinks(project);
  document.title = `${project.title} | ${copy('MVAS 实验室', 'MVAS Laboratory')}`;
  setMeta('description', project.summary || '');

  main().innerHTML = `
    <div class="page-wrap">
      <p class="project-crumb"><a href="${rootPath()}htmls/research_${language()}.html">${copy('← 研究方向', '← Research')}</a></p>
      <div class="project-masthead">
        <div>
          ${eyebrow(String((projects.findIndex((item) => item.slug === project.slug) + 1)).padStart(2, '0'), (project.tags || []).join(' / ') || copy('研究项目', 'Research project'))}
          <h1>${escape(project.title)}</h1>
        </div>
        <p class="lede">${escape(project.summary)}</p>
      </div>
      <div class="project-body">
        <figure class="project-media">
          ${picture({ webp: posterWebp(project.slug), src: project.cover, root: rootPath(), alt: escape(project.title), width: 1400, height: 900, loading: 'eager', fetchpriority: 'high' })}
        </figure>
        <aside class="project-facts">
          ${project.challenge ? `<section><h2>${copy('挑战', 'Challenge')}</h2><p>${escape(project.challenge)}</p></section>` : ''}
          ${project.approach ? `<section><h2>${copy('方法', 'Approach')}</h2><p>${escape(project.approach)}</p></section>` : ''}
          ${(project.outcomes || []).length ? `<section><h2>${copy('成果', 'Outcomes')}</h2><ul>${project.outcomes.map((outcome) => `<li>${escape(outcome)}</li>`).join('')}</ul></section>` : ''}
          ${links.length ? `<section><h2>${copy('链接', 'Links')}</h2><div class="pub__links">${links.map((link) => `<a href="${escape(link.href)}" target="_blank" rel="noreferrer">${escape(link.label)}</a>`).join('')}</div></section>` : ''}
        </aside>
      </div>
      <p class="project-back"><a class="btn btn--quiet" href="${rootPath()}htmls/research_${language()}.html">${copy('← 返回研究方向', '← All research')}</a></p>
    </div>`;
}

/* ----------------------------------------------------------------- people */

function personCard(person) {
  const links = [
    person.email ? { label: 'Email', href: `mailto:${person.email}` } : null,
    person.homepage ? { label: 'Home', href: person.homepage } : null,
    person.scholar ? { label: 'Scholar', href: person.scholar } : null,
    person.github ? { label: 'GitHub', href: person.github } : null,
  ].filter(Boolean);
  return `<article class="face">
    <div class="face__portrait">${picture({ webp: portraitWebp(person.slug), src: person.photo, root: rootPath(), alt: escape(person.name), width: 480, height: 600 })}</div>
    <h3 class="face__name">${escape(person.name)}</h3>
    <p class="face__role">${escape(person.role)}</p>
    ${links.length ? `<div class="face__links">${links.map((link) => `<a href="${escape(link.href)}"${link.href.startsWith('http') ? ' target="_blank" rel="noreferrer"' : ''}>${link.label}</a>`).join('')}</div>` : ''}
  </article>`;
}

async function renderPeople() {
  const people = await dataset('people');
  const groups = [...new Set(people.map((person) => person.group))];

  const renderGroups = (records) => {
    if (!records.length) {
      return `<div class="empty" role="status"><strong>${copy('没有匹配的成员', 'No matching people')}</strong>${copy('试试其他姓名或角色关键词。', 'Try another name or role keyword.')}</div>`;
    }
    return groups.map((group) => {
      const members = records.filter((person) => person.group === group);
      if (!members.length) return '';
      return `<section class="people-group">
        <h2 class="people-group__title">${escape(group)}<span>${copy(`${members.length} 位`, `${members.length} people`)}</span></h2>
        <div class="face-grid">${members.map(personCard).join('')}</div>
      </section>`;
    }).join('');
  };

  main().innerHTML = `
    <div class="page-wrap">
      <div class="page-masthead">
        <div>
          ${eyebrow('02', copy('团队成员', 'People'))}
          <h1>${copy('让研究进入现实的人', 'The people who bring research into the world')}</h1>
        </div>
        <p class="lede">${copy('MVAS Lab 由来自机器人、控制与视觉交叉领域的研究人员和学生组成。', 'MVAS Lab brings together researchers and students across robotics, control, and vision.')}</p>
      </div>
      <div class="filters">
        <label class="filters__field filters__field--grow">
          <span class="filters__label">${copy('筛选', 'Filter')}</span>
          <input id="people-filter" type="search" name="people" autocomplete="off" placeholder="${copy('按姓名或角色检索…', 'Search name or role…')}">
        </label>
      </div>
      <p class="result-count" id="people-count" aria-live="polite"></p>
      <div id="people-list">${renderGroups(people)}</div>
    </div>`;

  const input = document.querySelector('#people-filter');
  const count = document.querySelector('#people-count');
  const update = () => {
    const query = input.value.trim().toLocaleLowerCase();
    const records = query
      ? people.filter((person) => `${person.name} ${person.role} ${person.group}`.toLocaleLowerCase().includes(query))
      : people;
    document.querySelector('#people-list').innerHTML = renderGroups(records);
    count.textContent = copy(`显示 ${records.length} 位，共 ${people.length} 位`, `Showing ${records.length} of ${people.length} people`);
  };
  input.addEventListener('input', update);
  update();
}

/* ----------------------------------------------------------- publications */

function legacyPublication(record, index) {
  return {
    slug: `legacy-${index}`,
    title: record.title_en,
    summary: record.authors || '',
    cover: 'images/pdf_icon.png',
    year: String(record.year || ''),
    venue: record.venue || '',
    doi: record.doi || '',
    pdf: record.pdf || '',
    video: record.video || '',
    code: record.code || '',
  };
}

function publicationRecord(publication) {
  const links = normalizeLinks(publication);
  return `<li class="pub">
    <p class="pub__year">${escape(publication.year)}</p>
    <div>
      <h3 class="pub__title">${escape(publication.title)}</h3>
      ${publication.summary ? `<p class="pub__meta">${escape(publication.summary)}</p>` : ''}
      ${publication.venue ? `<p class="pub__meta">${escape(publication.venue)}</p>` : ''}
      ${links.length ? `<div class="pub__links">${links.map((link) => `<a href="${escape(link.href)}" target="_blank" rel="noreferrer">${escape(link.label)}</a>`).join('')}</div>` : ''}
    </div>
  </li>`;
}

async function publicationRecords() {
  const [curated, legacy] = await Promise.all([dataset('publications'), loadJson(`${rootPath()}htmls/publications.json`)]);
  return [...curated, ...legacy.map(legacyPublication)]
    .filter((publication, index, records) => !publication.doi || records.findIndex((item) => item.doi === publication.doi) === index)
    .sort((a, b) => Number(b.year) - Number(a.year));
}

async function renderPublications() {
  const publications = await publicationRecords();
  const years = [...new Set(publications.map((publication) => publication.year).filter(Boolean))].sort((a, b) => Number(b) - Number(a));
  const types = [...new Set(publications.map((publication) => publication.type).filter(Boolean))];
  const countsByYear = publications.reduce((acc, publication) => {
    acc[publication.year] = (acc[publication.year] || 0) + 1;
    return acc;
  }, {});

  const params = new URLSearchParams(window.location.search);
  const state = {
    q: params.get('q') || '',
    year: params.get('year') || '',
    type: params.get('type') || '',
  };
  const COLLAPSED_BY_DEFAULT = 2;

  main().innerHTML = `
    <div class="page-wrap">
      <div class="page-masthead">
        <div>
          ${eyebrow('03', copy('学术成果', 'Publications'))}
          <h1>${copy('学术成果', 'Publications')}</h1>
        </div>
        <p class="lede">${copy(`共 ${publications.length} 篇，覆盖 ${years.length} 个年份。按年份分组，可直接跳到某个阶段。`, `${publications.length} records across ${years.length} years, grouped so any period can be reached directly.`)}</p>
      </div>

      <div class="filters">
        <label class="filters__field filters__field--grow">
          <span class="filters__label">${copy('检索', 'Search')}</span>
          <input id="pub-q" type="search" name="q" autocomplete="off" placeholder="${copy('标题、作者或期刊…', 'Title, author, or venue…')}" value="${escape(state.q)}">
        </label>
        <label class="filters__field filters__field--year">
          <span class="filters__label">${copy('年份', 'Year')}</span>
          <select id="pub-year" name="year">
            <option value="">${copy('全部年份', 'All years')}</option>
            ${years.map((year) => `<option value="${escape(year)}"${state.year === year ? ' selected' : ''}>${escape(year)}</option>`).join('')}
          </select>
        </label>
        <label class="filters__field filters__field--type">
          <span class="filters__label">${copy('类型', 'Type')}</span>
          <select id="pub-type" name="type">
            <option value="">${copy('全部类型', 'All types')}</option>
            ${types.map((type) => `<option value="${escape(type)}"${state.type === type ? ' selected' : ''}>${escape(type === 'journal' ? copy('期刊论文', 'Journal article') : type)}</option>`).join('')}
          </select>
        </label>
      </div>

      <div class="pub-layout">
        <aside class="pub-rail">
          <p class="pub-rail__title">${copy('按年份浏览', 'By year')}</p>
          <nav class="pub-rail__years" aria-label="${copy('按年份浏览成果', 'Browse publications by year')}">
            ${years.slice(0, 12).map((year) => `<a href="#y${year}" data-year-link="${escape(year)}">${escape(year)} <span>${countsByYear[year]}</span></a>`).join('')}
          </nav>
        </aside>
        <div>
          <p class="result-count" id="pub-count" aria-live="polite"></p>
          <div id="pub-groups"></div>
          <div class="pub-more" id="pub-more-wrap" hidden>
            <button class="btn btn--quiet" type="button" id="pub-more" aria-expanded="false">${copy('展开更早的年份', 'Show earlier years')}</button>
          </div>
        </div>
      </div>
    </div>`;

  const groupsHost = document.querySelector('#pub-groups');
  const countHost = document.querySelector('#pub-count');
  const moreWrap = document.querySelector('#pub-more-wrap');
  const moreButton = document.querySelector('#pub-more');

  const groupByYear = (records) => {
    const map = new Map();
    for (const record of records) {
      const year = record.year || copy('未标年份', 'Undated');
      if (!map.has(year)) map.set(year, []);
      map.get(year).push(record);
    }
    return [...map.entries()].sort((a, b) => Number(b[0]) - Number(a[0]));
  };

  const section = (year, records, hidden) => `<section class="pub-year" id="y${escape(year)}"${hidden ? ' hidden data-collapsed="true"' : ''}>
    <h2 class="pub-year__title">${escape(year)}<span>${copy(`${records.length} 篇`, `${records.length} records`)}</span></h2>
    <ol class="pub-list">${records.map(publicationRecord).join('')}</ol>
  </section>`;

  const render = () => {
    const filtered = filterPublications(publications, state.q, state.year, state.type);
    const filteredActive = Boolean(state.q || state.year || state.type);

    countHost.textContent = filtered.length
      ? copy(`显示 ${filtered.length} 篇`, `Showing ${filtered.length} records`)
      : '';

    if (!filtered.length) {
      groupsHost.innerHTML = `<div class="empty" role="status"><strong>${copy('没有匹配的成果', 'No matching publications')}</strong>${copy('试试更短的关键词，或清除年份与类型筛选。', 'Try a shorter query, or clear the year and type filters.')}</div>`;
      moreWrap.hidden = true;
      return;
    }

    const groups = groupByYear(filtered);
    groupsHost.innerHTML = groups
      .map(([year, records], index) => section(year, records, !filteredActive && index >= COLLAPSED_BY_DEFAULT))
      .join('');

    const collapsible = !filteredActive && groups.length > COLLAPSED_BY_DEFAULT;
    moreWrap.hidden = !collapsible;
    moreButton.setAttribute('aria-expanded', 'false');
    moreButton.textContent = copy(`展开更早的 ${groups.length - COLLAPSED_BY_DEFAULT} 个年份`, `Show ${groups.length - COLLAPSED_BY_DEFAULT} earlier years`);
  };

  const syncUrl = () => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(state)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const query = next.toString();
    history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`);
  };

  render();

  const q = document.querySelector('#pub-q');
  const year = document.querySelector('#pub-year');
  const type = document.querySelector('#pub-type');
  const onFilter = () => {
    state.q = q.value.trim();
    state.year = year.value;
    state.type = type.value;
    syncUrl();
    render();
  };
  q.addEventListener('input', onFilter);
  year.addEventListener('change', onFilter);
  type.addEventListener('change', onFilter);

  moreButton.addEventListener('click', () => {
    const expanded = moreButton.getAttribute('aria-expanded') === 'true';
    groupsHost.querySelectorAll('[data-collapsed="true"]').forEach((node) => { node.hidden = expanded; });
    moreButton.setAttribute('aria-expanded', String(!expanded));
    moreButton.textContent = expanded ? copy('展开更早的年份', 'Show earlier years') : copy('收起更早的年份', 'Hide earlier years');
  });

  document.querySelectorAll('[data-year-link]').forEach((link) => link.addEventListener('click', (event) => {
    const target = document.querySelector(`#y${CSS.escape(link.dataset.yearLink)}`);
    if (!target) return;
    event.preventDefault();
    if (target.hidden) {
      moreButton.click();
    }
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.querySelectorAll('[data-year-link]').forEach((item) => item.removeAttribute('aria-current'));
    link.setAttribute('aria-current', 'true');
  }));
}

/* ------------------------------------------------------------------- join */

async function renderJoin() {
  const join = await dataset('join');
  const steps = (join.process || []).length
    ? join.process
    : copy(
      ['写一封邮件说明你想做什么', '附上简历与成绩单', '约一次面谈'],
      ['Write an email about what you want to work on', 'Attach a CV and transcript', 'Meet us for a conversation'],
    );

  main().innerHTML = `
    <div class="page-wrap">
      <div class="page-masthead">
        <div>
          ${eyebrow('04', copy('加入我们', 'Join us'))}
          <h1>${escape(join.title || copy('加入我们的实验室', 'Join the laboratory'))}</h1>
        </div>
        <p class="lede">${escape(join.intro || '')}</p>
      </div>

      <div class="join-steps">
        ${steps.map((step, index) => `<article class="join-step">
          <p class="join-step__no">${String(index + 1).padStart(2, '0')}</p>
          <h2>${escape(step)}</h2>
        </article>`).join('')}
      </div>

      <div class="join-panels">
        <section>
          <h2>${copy('开放方向', 'Open positions')}</h2>
          <ul>${(join.roles || []).map((role) => `<li>${escape(role)}</li>`).join('')}</ul>
        </section>
        <section>
          <h2>${copy('联系前可准备', 'What to prepare')}</h2>
          <ul>${(join.materials || []).map((material) => `<li>${escape(material)}</li>`).join('')}</ul>
        </section>
      </div>

      <div class="join-contact">
        <h2>${copy('直接联系', 'Get in touch')}</h2>
        <p>${copy('把邮件写给我们，说明你的研究兴趣和你希望解决的问题。', 'Write to us about your research interest and the problem you want to solve.')}</p>
        <a class="join-contact__mail" href="mailto:${escape(join.contact)}">${escape(join.contact)}</a>
      </div>
    </div>`;
}

/* -------------------------------------------------------------------- boot */

const pageRenderers = {
  home: renderHome,
  research: renderResearch,
  people: renderPeople,
  publications: renderPublications,
  join: renderJoin,
  project: renderProject,
};

export async function bootPage() {
  const root = new URL('../../', import.meta.url).pathname;
  const nested = new URL('.', window.location.href).pathname !== root;
  // Paint the masthead before the first frame: the labels are static, so the
  // shell must not wait on the site feed. The second pass only fills in the
  // address, e-mail and university name.
  renderSiteShell({ nested }, language());
  renderSiteShell({ nested, ...(await dataset('site')) }, language());
  await pageRenderers[document.body.dataset.page]?.();
}

bootPage().catch((error) => {
  console.error(error);
  showPageError(copy('内容加载失败，请刷新页面后重试。', 'Content failed to load. Please refresh and try again.'));
});

// Local previews keep using their packaged media.
if (typeof window !== 'undefined' && window.location.hostname === 'jglulab.github.io') {
  const library = document.createElement('script');
  library.src = '/asset/shared.js';
  document.head.append(library);
}
