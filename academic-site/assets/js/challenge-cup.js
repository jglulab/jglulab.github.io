(() => {
  const frame = document.querySelector('.banner-frame');
  const original = frame?.querySelector('img');
  if (!original) return;

  const english = document.documentElement.lang.startsWith('en');
  const photos = [
    ['擂主合影', 'Group photo'],
    ['现场照片1', 'At the competition 1'],
    ['合照1', 'Team photo 1'],
    ['现场照片2', 'At the competition 2'],
    ['合照2', 'Team photo 2'],
  ];
  const images = photos.map(([name, translation]) => {
    const image = new Image();
    image.alt = english ? '2026 Challenge Cup · ' + translation : '2026 挑战杯 · ' + name;
    image.src = '/asset/日常新闻/2026挑战杯/网页/' + name + '.webp';
    return image;
  });
  original.alt = english ? 'Lab group photo' : '实验室合照';


  frame.style.position = 'relative';
  const bar = document.createElement('div');
  bar.className = 'cup-sides';
  const style = document.createElement('style');
  style.textContent = `
    .cup-sides button {
      position:absolute; top:0; bottom:0; width:clamp(44px, 7%, 64px);
      border:0; padding:0; cursor:pointer; color:white; font:32px/1 sans-serif;
      background:rgb(0 0 0 / 14%); text-shadow:0 1px 4px #333;
    }
    .cup-sides button:first-child { left:0 }
    .cup-sides button:last-child { right:0 }
    .cup-sides button:hover, .cup-sides button:focus-visible { background:rgb(0 0 0 / 32%) }
    .cup-sides button:focus-visible { outline:2px solid white; outline-offset:-4px }
  `;
  frame.append(style);
  let current = -1;
  let request = 0;

  async function show(step) {
    const ticket = ++request;
    let next = current;
    for (let i = 0; i < images.length; i++) {
      next = (next + step + images.length) % images.length;
      const image = images[next];
      try {
        await image.decode();
      } catch {
        if (ticket !== request) return;
        continue;
      }
      if (ticket !== request || next === current) return;
      frame.querySelector('img').replaceWith(image);
      current = next;
      if (!bar.isConnected) frame.append(bar);
      return;
    }
  }

  function button(label, arrow, step) {
    const control = document.createElement('button');
    control.type = 'button';
    control.setAttribute('aria-label', label);
    control.textContent = arrow;
    control.addEventListener('click', () => show(step));
    return control;
  }

  bar.append(button(english ? 'Previous photo' : '上一张', '‹', -1),
    button(english ? 'Next photo' : '下一张', '›', 1));
  show(1);
})();
