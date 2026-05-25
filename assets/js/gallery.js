/**
 * Multimedia Gallery — filters & lightbox
 */
(function () {
  'use strict';

  const CATEGORIES = {
    '3D Render': 'render',
    Wallpaper: 'wallpaper',
    'Fan Art': 'fanart',
  };

  function init() {
    const lightbox = document.getElementById('gallery-lightbox');
    if (!lightbox) return;

    const items = document.querySelectorAll('.masonry-item');
    items.forEach((item, i) => {
      const badge = item.querySelector('span.uppercase, span[class*="uppercase"]');
      const label = badge ? badge.textContent.trim() : 'All Works';
      const cat = CATEGORIES[label] || 'render';
      item.dataset.category = cat;

      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        const title = item.querySelector('h3');
        const artist = item.querySelector('p.text-sm');
        openLightbox(lightbox, {
          src: img?.src || '',
          title: title?.textContent || 'Untitled',
          artist: artist?.textContent || '',
          category: label,
        });
      });
    });

    const closeBtn = lightbox.querySelector('button');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => closeLightbox(lightbox));
    }
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox(lightbox);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLightbox(lightbox);
    });

    const filterBtns = document.querySelectorAll('main .flex.flex-wrap.gap-2 button');
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => {
          b.classList.remove('bg-primary-container', 'text-on-primary-container', 'border-primary/50', 'shadow-[0_0_10px_rgba(0,191,255,0.4)]');
          b.classList.add('bg-surface-container-high', 'text-on-surface-variant');
        });
        btn.classList.add('bg-primary-container', 'text-on-primary-container', 'border', 'border-primary/50', 'shadow-[0_0_10px_rgba(0,191,255,0.4)]');
        btn.classList.remove('bg-surface-container-high', 'text-on-surface-variant');

        const text = btn.textContent.trim();
        const filter = text === 'All Works' ? 'all'
          : text === 'Wallpapers' ? 'wallpaper'
          : text === '3D Renders' ? 'render'
          : text === 'Fan Art' ? 'fanart' : 'all';

        items.forEach((item) => {
          const match = filter === 'all' || item.dataset.category === filter;
          item.classList.toggle('filtered-out', !match);
        });
      });
    });

    const downloadBtn = lightbox.querySelector('button[class*="bg-primary-container"]');
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        const img = lightbox.querySelector('img');
        if (!img?.src) return;
        const a = document.createElement('a');
        a.href = img.src;
        a.download = 'region-explorer-wallpaper.jpg';
        a.target = '_blank';
        a.click();
        window.RegionExplorer.toast('Opening image — right-click to save', 'success');
      });
    }
  }

  function openLightbox(lightbox, data) {
    lightbox.classList.remove('hidden');
    lightbox.classList.add('flex');
    const img = lightbox.querySelector('img');
    const title = lightbox.querySelector('h2');
    if (img) img.src = data.src;
    if (title) title.textContent = data.title;
    const cat = lightbox.querySelector('span.uppercase');
    if (cat) cat.textContent = data.category;
  }

  function closeLightbox(lightbox) {
    lightbox.classList.add('hidden');
    lightbox.classList.remove('flex');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
