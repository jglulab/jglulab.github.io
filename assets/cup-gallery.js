(() => {
  const local = new URL('./cup-2026/', document.currentScript.src);
  const files = ['擂主合影', '现场照片1', '合照1', '现场照片2', '合照2'];
  const labels = ['Group photo', 'At the competition 1', 'Team photo 1', 'At the competition 2', 'Team photo 2'];
  const library = '/asset/日常新闻/2026挑战杯/网页/';

  class CupGallery extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({mode: 'open'});
      root.innerHTML = `<style>
        :host{display:block;width:min(92%,840px);margin:2rem auto;color:inherit}
        figure{margin:0}
        img{display:block;width:100%;aspect-ratio:4/3;object-fit:contain}
        figcaption{display:flex;align-items:center;justify-content:space-between;gap:.5rem;font-size:1rem;text-align:center}
        button{font:inherit;font-size:1.4rem;cursor:pointer;color:inherit;border:0;background:transparent;min-height:44px;min-width:44px}
      </style>
      <figure><img><figcaption><button type="button">←</button><span aria-live="polite"></span><button type="button">→</button></figcaption></figure>`;
      const [prev, next] = root.querySelectorAll('button');
      const img = root.querySelector('img');
      const caption = root.querySelector('span');
      let index = 0;
      function translate() {
        const english = document.documentElement.lang.startsWith('en');
        prev.ariaLabel = english ? 'Previous photo' : '上一张';
        next.ariaLabel = english ? 'Next photo' : '下一张';
        img.alt = english ? '2026 Challenge Cup · ' + labels[index] : '2026 挑战杯 · ' + files[index];
        caption.textContent = img.alt + ' · ' + (index + 1) + ' / ' + files.length;
      }
      function show(step) {
        index = (index + step + files.length) % files.length;
        translate();
        const fallback = new URL(index + '.webp', local).href;
        img.onerror = () => {
          img.onerror = null;
          if (img.src !== fallback) img.src = fallback;
        };
        img.src = location.hostname === 'jglulab.github.io' ? library + files[index] + '.webp' : fallback;
      }
      prev.onclick = () => show(-1);
      next.onclick = () => show(1);
      document.addEventListener('mvas:language', translate);
      show(0);
    }
  }
  customElements.define('cup-gallery', CupGallery);
})();
