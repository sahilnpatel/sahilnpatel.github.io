(() => {
  const initPageFeatures = () => {
    const photoDialog = document.querySelector('.photo-dialog');
    if (photoDialog && !photoDialog.dataset.bound) {
      photoDialog.dataset.bound = 'true';
      const full = photoDialog.querySelector('.full-photo');
      const photos = Array.from(document.querySelectorAll('.photo-open'));
      let ordered = photos;
      let active = 0;
      function selectPhoto(index) {
        active = (index + ordered.length) % ordered.length;
        const link = ordered[active];
        full.src = link.href;
        full.alt = link.querySelector('img').alt;
        photoDialog.querySelector('.photo-caption').textContent = link.dataset.caption;
      }
      photos.forEach(link => link.addEventListener('click', event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        // The wide landscape photo moves above the pair of portraits on phones.
        ordered = photos.slice().sort((a, b) => a.offsetTop - b.offsetTop || a.offsetLeft - b.offsetLeft);
        selectPhoto(ordered.indexOf(link));
        photoDialog.showModal();
      }));
      photoDialog.querySelector('.photo-prev').addEventListener('click', () => selectPhoto(active - 1));
      photoDialog.querySelector('.photo-next').addEventListener('click', () => selectPhoto(active + 1));
      photoDialog.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') selectPhoto(active - 1);
        if (event.key === 'ArrowRight') selectPhoto(active + 1);
      });
      photoDialog.querySelector('.photo-close').addEventListener('click', () => photoDialog.close());
      photoDialog.addEventListener('click', event => {
        if (event.target === photoDialog) {
          const rect = photoDialog.getBoundingClientRect();
          if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) photoDialog.close();
        }
      });
    }
  };

  const pagePaths = new Set(['/', '/index.html', '/work.html', '/interests.html', '/hobbies.html', '/writing.html', '/ai-policy.html', '/quotes.html']);
  let navigationId = 0;
  const showPage = async (address, addHistory) => {
    const currentNavigation = ++navigationId;
    try {
      const response = await fetch(address, { cache: 'no-cache' });
      if (!response.ok) throw new Error('Page unavailable');
      const nextDocument = new DOMParser().parseFromString(await response.text(), 'text/html');
      if (currentNavigation !== navigationId) return;
      const nextHeader = nextDocument.querySelector('header');
      const nextMain = nextDocument.querySelector('#main');
      const currentHeader = document.querySelector('header');
      const currentMain = document.querySelector('#main');
      if (!nextHeader || !nextMain || !currentHeader || !currentMain) throw new Error('Page layout unavailable');

      window.cleanupQuotebook?.();
      window.cleanupInterestField?.();
      document.querySelector('.photo-dialog')?.remove();
      const nextDialog = nextDocument.querySelector('.photo-dialog');
      if (nextDialog) document.body.append(nextDialog);
      const nextFooter = nextDocument.querySelector('footer');
      if (nextFooter) document.querySelector('footer')?.replaceWith(nextFooter);
      for (const name of ['description', 'theme-color']) {
        const nextMeta = nextDocument.querySelector('meta[name="' + name + '"]');
        if (nextMeta) document.querySelector('meta[name="' + name + '"]')?.setAttribute('content', nextMeta.content);
      }
      currentHeader.replaceWith(nextHeader);
      currentMain.replaceWith(nextMain);
      nextMain.classList.add('page-arriving');
      nextMain.addEventListener('animationend', () => nextMain.classList.remove('page-arriving'), { once: true });
      document.title = nextDocument.title;
      document.body.className = nextDocument.body.className;

      document.head.querySelectorAll('style[data-page-style]').forEach(style => style.remove());
      nextDocument.head.querySelectorAll('style').forEach(style => {
        const copy = style.cloneNode(true);
        copy.dataset.pageStyle = 'true';
        document.head.append(copy);
      });

      if (addHistory) history.pushState({}, '', address);
      nextMain.setAttribute('tabindex', '-1');
      nextMain.focus({ preventScroll: true });
      const hash = new URL(address, location.href).hash;
      const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) target.scrollIntoView();
      else window.scrollTo(0, 0);
      initPageFeatures();

      const pageScripts = ['daily-reading.js', 'interest-field.js', 'quotes.js', 'genome-intro.js'];
      document.querySelectorAll('script[src]').forEach(script => {
        try {
          const pathname = new URL(script.src).pathname;
          if (pageScripts.some(file => pathname.endsWith('/' + file))) script.remove();
        } catch {}
      });
      for (const file of pageScripts) {
        const needed = Array.from(nextDocument.querySelectorAll('script[src]'))
          .find(script => {
            try { return new URL(script.getAttribute('src'), address).pathname.endsWith('/' + file); } catch { return false; }
          });
        if (!needed) continue;
        const pageScript = document.createElement('script');
        pageScript.src = new URL(needed.getAttribute('src'), address).href;
        pageScript.async = false;
        pageScript.dataset.pageScript = file;
        document.body.append(pageScript);
      }
    } catch {
      if (currentNavigation === navigationId) location.assign(address);
    }
  };

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    const destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin || !pagePaths.has(destination.pathname) || destination.pathname === location.pathname) return;
    event.preventDefault();
    showPage(destination.href, true);
  });
  window.addEventListener('popstate', () => showPage(location.href, false));

  initPageFeatures();
})();
