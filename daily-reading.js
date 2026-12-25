// The homepage and archive share a single feed, newest first.
(async () => {
  const main = document.querySelector('#main');
  const preview = main?.querySelector('#home-policy-preview');
  const heading = main?.querySelector('.page-heading');
  if (!preview && !(heading && document.body.classList.contains('ai-policy-page'))) return;

  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const safeUrl = value => {
    try {
      const url = new URL(value);
      if (url.protocol === 'https:') return url.href;
    } catch {}
  };
  const excerpt = text => {
    if (text.length <= 180) return text;
    if (typeof Intl.Segmenter === 'function') {
      const sentences = new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text);
      let result = '';
      for (const {segment} of sentences) {
        if (result.length + segment.length > 235) break;
        result += segment;
        if (result.length > 65) return result.trim();
      }
    }
    return text.slice(0, 200).replace(/\s+\S*$/, '').trimEnd() + '…';
  };

  function articleFor(entry) {
    const article = el('article', '', 'post-preview');
    article.tabIndex = -1;
    const date = el('time', entry.date);
    date.dateTime = entry.date;
    const meta = el('p', '', 'post-meta');
    meta.append(date);
    article.append(meta, el('h2', entry.title));
    if (entry.quote) {
      const quote = el('blockquote');
      quote.append(el('p', '“' + entry.quote + '”'));
      if (entry.attribution) quote.append(el('cite', entry.attribution));
      article.append(quote);
    }
    article.append(el('p', entry.summary));
    if (entry.question) article.append(el('p', entry.question, 'reflection'));
    for (const source of entry.sources) {
      const url = safeUrl(source?.url);
      if (!url) continue;
      const link = el('a', (source.title || 'Original source') + ' ↗', 'read-more');
      link.href = url;
      const row = el('div', '', 'source');
      row.append(link);
      article.append(row);
    }
    return article;
  }

  function archive(entries) {
    const controls = el('div', '', 'archive-controls');
    const search = el('input');
    search.type = 'search';
    search.placeholder = 'Search notes and sources';
    search.setAttribute('aria-label', 'Search reading notes and sources');
    const count = el('span', '', 'archive-count');
    count.setAttribute('role', 'status');
    controls.append(search, count);
    const section = el('section', '', 'daily-entries');
    section.setAttribute('aria-label', 'AI safety and policy readings');
    const older = el('div', '', 'older');
    const more = el('button'), all = el('button');
    older.append(more, all);
    const formatDate = new Intl.DateTimeFormat('en-US', { dateStyle:'long', timeZone:'UTC' });
    const normalize = text => text.toLowerCase().replace(/[’‘]/g, "'").replace(/[–—]/g, '-');
    const rows = entries.map(entry => {
      const article = articleFor(entry);
      const content = [entry.date, formatDate.format(new Date(entry.date)), entry.title, entry.summary,
        entry.question, entry.quote, entry.attribution, ...entry.sources.flatMap(s => [s?.title, s?.url])];
      section.append(article);
      return { article, text:normalize(content.join(' ')) };
    });

    const step = 8;
    let matches = rows;
    let visible = 0;
    function display(limit) {
      visible = Math.min(limit, matches.length);
      const shown = new Set(matches.slice(0, visible));
      rows.forEach(row => row.article.hidden = !shown.has(row));
      const remaining = matches.length - visible;
      const total = matches.length;
      const label = total === 1 ? 'reading' : 'readings';
      count.textContent = !total ? 'No matching readings' :
        (remaining ? visible + ' of ' : '') + total + ' ' + label;
      older.hidden = !remaining;
      more.textContent = 'Show ' + Math.min(remaining, step) + ' more ↓';
      all.hidden = remaining <= step;
      all.textContent = 'Show all ' + total;
    }
    search.addEventListener('input', () => {
      const terms = normalize(search.value.trim()).split(/\s+/);
      matches = rows.filter(row => terms.every(term => row.text.includes(term)));
      display(step);
    });
    function expand(limit) {
      const next = matches[visible];
      display(limit);
      next?.article.focus({ preventScroll:true });
    }
    more.addEventListener('click', () => expand(visible + step));
    all.addEventListener('click', () => expand(matches.length));
    display(step);
    return [controls, section, older];
  }

  const status = el('p', 'Loading readings…', 'archive-count');
  status.setAttribute('role', 'status');
  if (!preview) heading.after(status);
  try {
    const response = await fetch('reading-ai-policy.json', {cache:'no-cache'});
    if (!response.ok) throw new Error('Feed unavailable');
    const data = await response.json();
    if (!main.isConnected) return;
    const entries = data.entries.filter(e =>
      typeof e?.id === 'string' && typeof e.title === 'string' && typeof e.summary === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(e.date) && Number.isFinite(Date.parse(e.date)) &&
      Array.isArray(e.sources) && e.sources.some(s => safeUrl(s?.url))
    ).sort((a,b) => b.date.localeCompare(a.date));
    if (!entries.length) throw new Error('Feed empty');
    if (preview) {
      const latest = entries[0];
      preview.querySelector('.post-meta').textContent = 'AI SAFETY & POLICY · ' + latest.date;
      preview.querySelector('h3 a').textContent = latest.title;
      preview.querySelector('p:not(.post-meta)').textContent = excerpt(latest.summary);
    } else {
      status.replaceWith(...archive(entries));
    }
  } catch {
    status.textContent = 'The reading archive couldn’t load. Refresh the page to try again.';
  }
})();
