// 页面公共逻辑：品牌、导航、公告、服务器状态、下载/注册链接。
// 本站不展示在线人数，也不从接口读取人数。
(() => {
  const cfg = window.SITE_CONFIG || {};

  const set = (selector, text) => {
    document.querySelectorAll(selector).forEach(node => { node.textContent = text; });
  };

  /* ---------------- 顶部导航 ---------------- */

  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const head = document.getElementById('siteHead');

  const closeMenu = () => {
    if (!nav || !toggle) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', '打开菜单');
  };

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
      if (open) head?.classList.add('is-solid');
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1080) closeMenu();
    });
  }

  // 滚动后导航变为实色背景
  if (head) {
    let ticking = false;
    const update = () => {
      head.classList.toggle('is-solid', window.scrollY > 24);
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  /* ---------------- 动效：入场 / 数字 / 视差 ---------------- */

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canObserve = 'IntersectionObserver' in window && !reduceMotion;

  const revealGroups = [
    ['.sec-head', 0],
    ['.stat', 50],
    ['.feature', 55],
    ['.step', 90],
    ['.start-cta', 0],
    ['.faq details', 55],
    ['.notice-list', 0],
    ['.attr-panel', 0]
  ];

  let revealObserver = null;

  const setupReveal = () => {
    if (!canObserve) return;

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    }

    revealGroups.forEach(([selector, step]) => {
      document.querySelectorAll(selector).forEach((node, index) => {
        if (node.dataset.revealReady) return;
        node.dataset.revealReady = '1';
        node.classList.add('reveal');
        if (step) node.style.transitionDelay = Math.min(index * step, 420) + 'ms';
        revealObserver.observe(node);
      });
    });

    document.querySelectorAll('.attr-panel').forEach(panel => {
      if (panel.dataset.staggerReady) return;
      panel.dataset.staggerReady = '1';
      panel.classList.add('stagger-ready');
      panel.querySelectorAll('.attr').forEach((row, index) => {
        row.style.setProperty('--i', index);
      });
    });

    // 兜底：4 秒后只显示当前视口内仍未触发的元素；视口外的继续等滚动
    window.setTimeout(() => {
      document.querySelectorAll('.reveal:not(.in)').forEach(node => {
        if (node.getBoundingClientRect().top < window.innerHeight) node.classList.add('in');
      });
    }, 4000);
  };

  const countUp = element => {
    const target = Number(element.dataset.count) || 0;
    const duration = 900;
    const delay = ((Number(element.dataset.countIndex) || 0) % 4) * 60;
    const start = performance.now() + delay;
    const ease = t => 1 - Math.pow(1 - t, 3);
    let last = -1;
    let lastPaint = 0;

    const frame = now => {
      const progress = Math.min(1, Math.max(0, (now - start) / duration));
      if (now - lastPaint >= 32) {
        const value = Math.round(target * ease(progress));
        if (value !== last) {
          element.textContent = String(value);
          last = value;
        }
        lastPaint = now;
      }
      if (progress < 1) requestAnimationFrame(frame);
      else element.textContent = String(target);
    };
    requestAnimationFrame(frame);
  };

  const setupCounters = () => {
    const numbers = [...document.querySelectorAll('[data-count]')];
    if (!numbers.length) return;

    if (!canObserve) {
      numbers.forEach(element => { element.textContent = element.dataset.count; });
      return;
    }

    let counterObserver = null;

    const startCount = element => {
      if (element.dataset.counted) return;
      element.dataset.counted = '1';
      if (counterObserver) counterObserver.unobserve(element);
      countUp(element);
    };

    counterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) startCount(entry.target);
      });
    }, { rootMargin: '0px 0px 15% 0px', threshold: .2 });

    numbers.forEach((element, index) => {
      element.textContent = '0';
      element.dataset.countIndex = index;
      counterObserver.observe(element);
    });

    // 快速拖动滚动条/锚点跳转时，IntersectionObserver 可能整段跳过；
    // 滚动时补一次邻近判断，避免数字停在 0。
    let counterTick = false;
    const checkCounters = () => {
      counterTick = false;
      numbers.forEach(element => {
        if (element.dataset.counted) return;
        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight + 40 && rect.bottom > -240) startCount(element);
      });
    };
    window.addEventListener('scroll', () => {
      if (counterTick) return;
      counterTick = true;
      requestAnimationFrame(checkCounters);
    }, { passive: true });
    checkCounters();
  };

  const setupParallax = () => {
    const hero = document.querySelector('.hero');
    if (!hero || reduceMotion) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let frame = 0;
    let x = 0;
    let y = 0;

    const apply = () => {
      hero.style.setProperty('--px', x.toFixed(3));
      hero.style.setProperty('--py', y.toFixed(3));
      frame = 0;
    };

    hero.addEventListener('pointermove', event => {
      const rect = hero.getBoundingClientRect();
      x = ((event.clientX - rect.left) / rect.width - .5) * 2;
      y = ((event.clientY - rect.top) / rect.height - .5) * 2;
      if (!frame) frame = requestAnimationFrame(apply);
    }, { passive: true });

    hero.addEventListener('pointerleave', () => {
      x = 0;
      y = 0;
      if (!frame) frame = requestAnimationFrame(apply);
    });
  };

  const syncAnimationState = () => {
    document.documentElement.classList.toggle('is-paused', document.hidden);
  };

  setupReveal();
  setupCounters();
  setupParallax();
  syncAnimationState();
  document.addEventListener('visibilitychange', syncAnimationState);

  /* ---------------- 内容 ---------------- */

  document.addEventListener('DOMContentLoaded', async () => {
    // 品牌与副标题
    if (cfg.brand) {
      set('[data-brand]', cfg.brand);
      document.title = document.title.replace(/^群英会/, cfg.brand).replace(/群英会/g, cfg.brand);
    }
    if (cfg.subtitle) set('[data-subtitle]', cfg.subtitle);

    // 当前导航高亮
    const page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('nav a').forEach(link => {
      if (link.getAttribute('href') === page) {
        link.classList.add('active');
        link.classList.add('is-active');
        link.setAttribute('aria-current', 'page');
      }
    });

    // 页脚
    const footer = [];
    if (cfg.qqGroup) footer.push('玩家群：' + cfg.qqGroup);
    if (cfg.website) footer.push('官网：' + cfg.website);
    if (cfg.support) footer.push(cfg.support);
    document.querySelectorAll('[data-footer]').forEach(node => {
      node.textContent = footer.length ? footer.join(' · ') : (cfg.brand || '') + ' · 祝各位勇士游戏愉快';
    });

    // 下载链接
    // [data-download] 是站内「下载」入口：保持它指向 download.html，让玩家先看到安装步骤和
    // Windows SmartScreen（未签名程序）的首次打开说明；只有下载页自己的大按钮
    // [data-download-direct] 才直接指向 zip 直链。
    document.querySelectorAll('[data-download-direct]').forEach(node => {
      if (cfg.downloadUrl) {
        node.href = cfg.downloadUrl;
      } else {
        node.classList.add('disabled');
        node.removeAttribute('href');
        node.textContent = '客户端准备中';
      }
    });
    document.querySelectorAll('[data-download-backup]').forEach(node => {
      if (cfg.downloadUrlBackup) {
        node.href = cfg.downloadUrlBackup;
        node.hidden = false;
      } else {
        node.hidden = true;
      }
    });
    if (cfg.clientVersion) set('[data-version]', 'v' + cfg.clientVersion);
    if (cfg.clientSize) set('[data-size]', cfg.clientSize);

    // 注册入口（仅用于显式标记 data-register 的元素）
    document.querySelectorAll('[data-register]').forEach(node => {
      if (cfg.registerUrl) {
        node.href = cfg.registerUrl;
      } else {
        node.classList.add('disabled');
        node.removeAttribute('href');
        node.textContent = '请联系管理员开号';
      }
    });

    // 公告（file:// 预览时跳过 fetch，保留静态内容）
    if (location.protocol !== 'file:') try {
      const response = await fetch('data/notices.json', { cache: 'no-store' });
      const notices = await response.json();
      const targets = document.querySelectorAll('[data-notices]');
      if (targets.length && Array.isArray(notices)) {
        targets.forEach(target => {
          const limit = Number(target.dataset.notices) || notices.length;
          target.innerHTML = '';
          notices.slice(0, limit).forEach(item => {
            const wrap = document.createElement('div');
            wrap.className = 'item';
            const date = document.createElement('div');
            date.className = 'date';
            date.textContent = item.date || '';
            const title = document.createElement('div');
            title.className = 'title';
            title.textContent = item.title || '';
            const body = document.createElement('div');
            body.className = 'notice';
            body.textContent = item.body || '';
            wrap.append(date, title, body);
            target.append(wrap);
          });
          if (!notices.length) {
            target.innerHTML = '<p class="muted">暂无公告</p>';
          }
        });
      }
    } catch {
      // file:// 直接打开时 fetch 会被拦截：保留页面里写好的静态公告。
      document.querySelectorAll('[data-notices]').forEach(target => {
        if (!target.querySelector('.item')) target.innerHTML = '<p class="muted">暂无公告</p>';
      });
    }

    // 服务器状态：只显示「运行中 / 维护中」，不显示任何人数
    const list = document.querySelector('[data-servers]');
    if (cfg.apiBase && list) {
      try {
        const response = await fetch(cfg.apiBase.replace(/\/$/, '') + '/api/status', { cache: 'no-store' });
        if (response.ok) {
          const status = await response.json();
          const servers = Array.isArray(status.servers) ? status.servers : [];
          list.innerHTML = '';
          servers.forEach(server => {
            const row = document.createElement('div');
            row.style.display = 'flex';
            row.style.justifyContent = 'space-between';
            row.style.fontSize = '13px';
            row.style.padding = '4px 0';
            row.style.borderTop = '1px dashed rgba(217,172,84,.18)';
            const name = document.createElement('span');
            name.textContent = server.name || ('服务器 ' + server.id);
            const badge = document.createElement('span');
            badge.className = 'badge' + (server.isOnline ? '' : ' off');
            badge.textContent = server.isOnline ? '运行中' : '维护中';
            row.append(name, badge);
            list.append(row);
          });
          if (!servers.length) list.innerHTML = '<p class="muted">暂无服务器信息</p>';
          return;
        }
      } catch { }
      list.innerHTML = '<p class="muted">状态获取失败</p>';
    }
  });
})();
