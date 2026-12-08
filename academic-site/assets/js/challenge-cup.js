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
  images.push(original);

  const bar = document.createElement('div');
  bar.className = 'banner-caption cup-controls';
  const caption = document.createElement('span');
  caption.setAttribute('aria-live', 'polite');
  let current = images.length - 1;
  let request = 0;

  async function show(step) {
    const ticket = ++request;
    let next = current;
    for (let i = 0; i < images.length; i++) {
      next = (next + step + images.length) % images.length;
      const image = images[next];
      try {
        if (image !== original) await image.decode();
      } catch {
        if (ticket !== request) return;
        continue;
      }
      if (ticket !== request || next === current) return;
      frame.querySelector('img').replaceWith(image);
      current = next;
      caption.textContent = image.alt + '  ·  ' + (current + 1) + ' / ' + images.length;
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

  bar.append(button(english ? 'Previous photo' : '上一张', '←', -1),
    caption, button(english ? 'Next photo' : '下一张', '→', 1));
  show(1);
})();
