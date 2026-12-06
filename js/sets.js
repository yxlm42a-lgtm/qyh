// 远古装备图鉴
(() => {
  const dataUrl = 'data/sets.json';
  const grid = document.getElementById('setGrid');
  const countNode = document.getElementById('setCount');
  const emptyNode = document.getElementById('setEmpty');
  const tabs = document.getElementById('setTabs');
  const search = document.getElementById('setSearch');
  const modal = document.getElementById('setModal');
  const sourceMaps = document.getElementById('sourceMaps');

  if (!grid || !modal) return;

  let sets = [];
  let activeClass = 'all';
  let query = '';
  let current = null;

  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const slotIcon = slot => {
    const paths = {
      '头盔': '<path d="M6 13V9a6 6 0 0 1 12 0v4"/><path d="M5 13h14v3a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-3Z"/><path d="M9 17h6"/>',
      '铠甲': '<path d="M8 4l4 2 4-2 3 5-3 2v7H8v-7L5 9l3-5Z"/><path d="M12 6v12"/>',
      '护腿': '<path d="M7 4h10l-1 7-1 9h-3l-1-7-1 7H7L8 11 7 4Z"/><path d="M12 11v2"/>',
      '护手': '<path d="M7 11V7a1.5 1.5 0 0 1 3 0v3-5a1.5 1.5 0 0 1 3 0v5-4a1.5 1.5 0 0 1 3 0v5-2a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-7 7h-1a5 5 0 0 1-5-5v-5Z"/>',
      '靴子': '<path d="M7 4h6v7l6 3v4a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M7 13h6"/>',
      '剑': '<path d="M14 3l7 7-9 9-4 1 1-4 9-9Z"/><path d="M5 19l-2 2"/><path d="M12 6l6 6"/>',
      '斧': '<path d="M13 4l5 5-3 3-5-5 3-3Z"/><path d="M12 10l-8 8"/><path d="M4 18l2 2"/>',
      '权杖': '<path d="M12 3v18"/><circle cx="12" cy="5" r="2"/><path d="M8 9h8"/>',
      '矛': '<path d="M12 3l3 5-3 13-3-13 3-5Z"/><path d="M12 8v13"/>',
      '弓': '<path d="M6 4c8 4 8 12 0 16"/><path d="M6 4v16"/><path d="M6 12h12"/><path d="M15 9l3 3-3 3"/>',
      '法杖': '<path d="M12 9v12"/><circle cx="12" cy="6" r="3"/><path d="M9 21h6"/>',
      '盾': '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3Z"/><path d="M9 12l2 2 4-4"/>',
      '翅膀': '<path d="M3 19c6-.6 9.4-3.6 10.8-9 .4 3.2-.4 5.7-2.2 7.6 3.9-.7 6-3.5 6.4-8.2 2.4 4.5 1 9.4-3.4 12.1H3Z"/>',
      '饰品': '<circle cx="12" cy="14" r="5"/><path d="M9 9l3-5 3 5"/>',
      '药水': '<path d="M10 3h4"/><path d="M11 3v5l-5 8a2 2 0 0 0 1.7 3h8.6A2 2 0 0 0 18 16l-5-8V3"/><path d="M8 14h8"/>',
      '卷轴': '<path d="M6 4h12v16H6z"/><path d="M9 8h6M9 12h6M9 16h4"/>'
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[slot] || paths['饰品']}</svg>`;
  };

  const emblem = (set, size = '') =>
    `<span class="set-emblem ${size} is-ancient" aria-hidden="true">${slotIcon(set.pieces[0]?.slot || '饰品')}</span>`;

  const matches = set => {
    if (activeClass !== 'all' && !set.classes.includes(activeClass)) return false;
    if (!query) return true;
    const hay = [set.name, set.nameEn, ...set.classes, ...set.pieces.map(p => p.name), ...set.pieces.map(p => p.slot)]
      .join(' ').toLowerCase();
    return hay.includes(query.toLowerCase());
  };

  const preview = set => {
    const first = set.thresholds.find(t => t.pieces === 2) || set.thresholds[0];
    return first ? `2 件：${first.options.join('、')}` : '2 件起效';
  };

  const render = () => {
    const list = sets.filter(matches);
    countNode.textContent = `显示 ${list.length} / ${sets.length} 套远古套装`;
    emptyNode.hidden = list.length > 0;
    grid.innerHTML = list.map(set => `
      <article class="set-card" tabindex="0" role="button"
               aria-label="${esc(set.name)} 套装详情" data-id="${set.id}">
        <div class="set-card-top">
          ${emblem(set)}
          <div class="set-card-name">
            <h3>${esc(set.name)}</h3>
            <em>${esc(set.nameEn)}</em>
          </div>
        </div>
        <div class="set-tags">${set.classes.map(c => `<span>${esc(c)}</span>`).join('')}</div>
        <p class="set-card-preview">${esc(preview(set))}</p>
        <div class="set-card-meta">
          <span><b>${set.pieceCount}</b> 件套</span>
          <span>2 件起效 · <b>${set.pieceCount}</b> 件满</span>
        </div>
      </article>
    `).join('');
  };

  const openModal = set => {
    current = set;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    modal.querySelector('[data-title]').textContent = set.name;
    modal.querySelector('[data-en]').textContent = set.nameEn;
    modal.querySelector('[data-kicker]').textContent = `ANCIENT SET · ${set.pieceCount} PIECES`;
    modal.querySelector('[data-emblem]').outerHTML =
      `<div class="set-emblem lg is-ancient" data-emblem aria-hidden="true">${slotIcon(set.pieces[0]?.slot || '饰品')}</div>`;
    modal.querySelector('[data-classes]').innerHTML = set.classes.map(c => `<span>${esc(c)}</span>`).join('');
    modal.querySelector('[data-source]').innerHTML =
      `${esc(set.source?.text || '当前远古套装来自 高级野外远古掉落、BOSS、混沌城堡与宝箱掉落（暂未上线，敬请期待）')}` +
      (set.source?.maps?.length ? `<br><span style="color:var(--muted-2)">高级野外地图：${set.source.maps.map(esc).join('、')}</span>` : '');
    modal.querySelector('[data-piece-count]').textContent = set.pieceCount;

    const range = modal.querySelector('#pieceRange');
    range.min = set.minPieces;
    range.max = set.maxPieces;
    range.value = set.minPieces;

    modal.querySelector('[data-scale]').innerHTML =
      Array.from({ length: set.maxPieces - set.minPieces + 1 }, (_, i) => `<span>${set.minPieces + i}</span>`).join('');

    modal.querySelector('[data-options]').innerHTML = set.thresholds.map(t => `
      <li data-pieces="${t.pieces}" class="${t.pieces === set.maxPieces ? 'is-full' : ''}">
        <span class="th">${t.pieces === set.maxPieces ? `全套 ${t.pieces} 件` : `${t.pieces} 件`}</span>
        <span class="opts">${t.options.map(o => `<span>${esc(o)}</span>`).join('')}</span>
      </li>
    `).join('');

    modal.querySelector('[data-piece-grid]').innerHTML = set.pieces.map(p => {
      const fullName = p.name.startsWith(set.name) ? p.name : `${set.name} ${p.name}`;
      return `
      <div class="set-piece is-glowing">
        <span class="mini">${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : slotIcon(p.slot)}</span>
        <span class="pn"><strong>${esc(fullName)}</strong></span>
      </div>
    `;
    }).join('');

    updateSlider();
    modal.querySelector('.set-modal-panel').focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    current = null;
  };

  const updateSlider = () => {
    if (!current) return;
    const range = modal.querySelector('#pieceRange');
    const value = Number(range.value);
    modal.querySelector('#pieceOutput').textContent = `${value} 件`;

    modal.querySelectorAll('[data-options] li').forEach(li => {
      const pieces = Number(li.dataset.pieces);
      li.classList.toggle('is-on', value >= pieces);
      li.classList.toggle('is-off', value < pieces);
    });

    const hint = modal.querySelector('[data-full-hint]');
    if (value >= current.maxPieces) {
      hint.innerHTML = `<b>全套 ${current.maxPieces} 件</b>：所有套装属性已激活。`;
    } else {
      hint.innerHTML = `还差 <b>${current.maxPieces - value}</b> 件达到全套满属性。`;
    }
  };

  const wireModal = () => {
    modal.querySelectorAll('[data-close]').forEach(node => node.addEventListener('click', closeModal));
    modal.querySelector('#pieceRange').addEventListener('input', updateSlider);

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !modal.hidden) closeModal();
    });
  };

  const wireGrid = () => {
    grid.addEventListener('click', event => {
      const card = event.target.closest('.set-card');
      if (!card) return;
      const set = sets.find(s => String(s.id) === card.dataset.id);
      if (set) openModal(set);
    });
    grid.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const card = event.target.closest('.set-card');
      if (!card) return;
      event.preventDefault();
      const set = sets.find(s => String(s.id) === card.dataset.id);
      if (set) openModal(set);
    });
  };

  const wireFilters = () => {
    tabs.addEventListener('click', event => {
      const button = event.target.closest('button[data-class]');
      if (!button) return;
      activeClass = button.dataset.class;
      tabs.querySelectorAll('button').forEach(b => {
        const active = b === button;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      render();
    });

    search.addEventListener('input', () => {
      query = search.value.trim();
      render();
    });
  };

  const init = async () => {
    wireGrid();
    wireFilters();
    wireModal();

    try {
      if (Array.isArray(window.__SETS__)) {
        sets = window.__SETS__;
      } else {
        const response = await fetch(dataUrl, { cache: 'no-cache' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        sets = await response.json();
      }
    } catch (error) {
      countNode.textContent = '套装数据加载失败，请刷新页面重试。';
      emptyNode.hidden = false;
      emptyNode.textContent = '套装数据加载失败。';
      return;
    }

    const maps = sets[0]?.source?.maps || [];
    sourceMaps.innerHTML = maps.map(m => `<li>${esc(m)}</li>`).join('');
    render();
  };

  init();
})();
