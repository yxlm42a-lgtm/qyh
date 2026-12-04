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

  /* ---------------- 入场动画 ---------------- */

  const revealTargets = document.querySelectorAll('.sec-head, .feature, .step, .attr-panel, .split-col, .stat');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });

    revealTargets.forEach((node, index) => {
      node.classList.add('reveal');
      node.style.transitionDelay = Math.min(index % 6, 5) * 45 + 'ms';
      observer.observe(node);
    });

    // 兜底：观察器异常时也让内容出现，避免整段空白
    window.setTimeout(() => {
      document.querySelectorAll('.reveal:not(.in)').forEach(node => node.classList.add('in'));
    }, 4000);
  }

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
    document.querySelectorAll('[data-download]').forEach(node => {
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
