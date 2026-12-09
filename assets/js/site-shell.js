const navigation = {
  zh: [
    ['research', '研究方向'],
    ['publications', '学术成果'],
    ['people', '团队成员'],
    ['join', '加入我们'],
  ],
  en: [
    ['research', 'Research'],
    ['publications', 'Publications'],
    ['people', 'Team'],
    ['join', 'Join Us'],
  ],
};

const pageFiles = {
  research: 'research',
  publications: 'publications',
  people: 'team',
  join: 'join',
  project: 'project',
};

export function toggleMobileMenu(menu, button, open = button.getAttribute('aria-expanded') !== 'true') {
  button.setAttribute('aria-expanded', String(open));
  menu.dataset.open = String(open);
}

/** WebP source, original master as the <img> fallback, explicit dimensions. */
export function picture({ webp, src, alt = '', width, height, loading = 'lazy', fetchpriority, root = '' }) {
  const dimension = width && height ? ` width="${width}" height="${height}"` : '';
  const priority = fetchpriority ? ` fetchpriority="${fetchpriority}"` : '';
  const sources = webp ? `<source srcset="${root}${webp}" type="image/webp">` : '';
  return `<picture>${sources}<img src="${root}${src}" alt="${alt}"${dimension} loading="${loading}"${priority}></picture>`;
}

export function renderSiteShell(site = {}, lang = document.body.dataset.lang) {
  const language = lang === 'en' ? 'en' : 'zh';
  const page = document.body.dataset.page;
  const activePage = page === 'project' ? 'research' : page;
  const nested = site.nested === true;
  const root = nested ? '../' : './';
  const home = `${root}index_${language}.html`;
  const pageHref = (name) => nested
    ? `${pageFiles[name]}_${language}.html`
    : `htmls/${pageFiles[name]}_${language}.html`;
  const alternate = language === 'zh' ? 'en' : 'zh';
  const projectSlug = document.body.dataset.project;
  const alternateHref = projectSlug
    ? `project-${projectSlug}_${alternate}.html`
    : page === 'home'
      ? `${root}index_${alternate}.html`
      : pageFiles[page]
        ? `${nested ? '' : 'htmls/'}${pageFiles[page]}_${alternate}.html${window.location.search}`
        : home;
  const labels = language === 'zh'
    ? {
      name: site.labName || '机器视觉与自主系统实验室',
      context: site.department || '上海交通大学自动化系',
      language: 'EN',
      menu: '菜单',
      close: '关闭',
      nav: '主导航',
      related: '相关链接',
      contact: '联系',
      navigate: '导航',
      university: '上海交通大学',
      footerNote: '本站内容由实验室维护',
    }
    : {
      name: site.labName || 'Machine Vision and Autonomous Systems Laboratory',
      context: site.department || 'Shanghai Jiao Tong University',
      language: '中文',
      menu: 'Menu',
      close: 'Close',
      nav: 'Primary navigation',
      related: 'Elsewhere',
      contact: 'Contact',
      navigate: 'Sections',
      university: 'Shanghai Jiao Tong University',
      footerNote: 'Maintained by the laboratory',
    };
  const universityUrl = site.university?.url || 'https://www.sjtu.edu.cn/';
  const universityName = site.university?.name || labels.university;

  document.querySelector('#site-header').innerHTML = `
    <header class="site-header">
      <div class="shell site-header__row">
        <a class="brand" href="${home}">
          <img class="brand__mark" src="${root}assets/img/lab_logo_img.webp" alt="" width="38" height="32">
          <span class="brand__text">
            <span class="brand__name">${labels.name}</span>
            <span class="brand__context">MVAS Lab · SJTU</span>
          </span>
        </a>
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">${labels.menu}</button>
        <nav class="site-nav" id="site-nav" data-open="false" aria-label="${labels.nav}">
          ${navigation[language].map(([name, label]) => `<a href="${pageHref(name)}"${activePage === name ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
        </nav>
        <div class="site-lang">
          <a class="site-school" href="${universityUrl}" target="_blank" rel="noopener noreferrer"><img src="${root}assets/img/sjtu_logo.webp" alt="${universityName}" width="24" height="24"></a>
          <a href="${alternateHref}" lang="${alternate}" hreflang="${alternate}">${labels.language}</a>
        </div>
      </div>
    </header>`;

  document.querySelector('#site-footer').innerHTML = `
    <footer class="site-footer">
      <div class="shell">
        <div class="footer__grid">
          <div>
            <div class="footer__brand">
              <img src="${root}assets/img/lab_logo_img.webp" alt="" width="32" height="27">
              <strong>${labels.name}</strong>
            </div>
            <p>${site.department || ''}</p>
          </div>
          <div>
            <p class="footer__title">${labels.contact}</p>
            <address>${site.address || ''}<br><a href="mailto:${site.email || ''}">${site.email || ''}</a></address>
          </div>
          <div>
            <p class="footer__title">${labels.navigate}</p>
            <p>${navigation[language].map(([name, label]) => `<a href="${pageHref(name)}">${label}</a>`).join('<br>')}</p>
          </div>
          <div>
            <p class="footer__title">${labels.related}</p>
            <p><a href="${universityUrl}" target="_blank" rel="noopener noreferrer">${universityName}</a><br><a href="${root}index_${alternate}.html" hreflang="${alternate}">${alternate === 'en' ? 'English site' : '中文站点'}</a></p>
          </div>
        </div>
        <div class="footer__legal">
          <span>&copy; ${new Date().getFullYear()} ${site.shortName || labels.name}</span>
          <span>${labels.footerNote}</span>
        </div>
      </div>
    </footer>`;

  const menu = document.querySelector('#site-nav');
  const button = document.querySelector('.menu-toggle');
  const setMenu = (open) => {
    toggleMobileMenu(menu, button, open);
    button.textContent = open ? labels.close : labels.menu;
  };
  button.addEventListener('click', () => setMenu(button.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      button.focus();
    }
  });
}
