// 页面公共逻辑：品牌、导航、公告、在线人数、下载/注册链接。
(() => {
  const cfg = window.SITE_CONFIG || {};

  const set = (selector, text) => {
    document.querySelectorAll(selector).forEach(node => { node.textContent = text; });
  };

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
      if (link.getAttribute('href') === page) link.classList.add('active');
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

    // 注册入口
    document.querySelectorAll('[data-register]').forEach(node => {
      if (cfg.registerUrl) {
        node.href = cfg.registerUrl;
      } else {
        node.classList.add('disabled');
        node.removeAttribute('href');
        node.textContent = '请联系管理员开号';
      }
    });

    // 公告
    try {
      const response = await fetch('data/notices.json', { cache: 'no-store' });
      const notices = await response.json();
      const target = document.querySelector('[data-notices]');
      if (target && Array.isArray(notices)) {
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
      }
    } catch {
      const target = document.querySelector('[data-notices]');
      if (target) target.innerHTML = '<p class="muted">暂无公告</p>';
    }

    // 在线人数（需要配置 apiBase）
    const onlineNodes = document.querySelectorAll('[data-online]');
    if (cfg.apiBase && onlineNodes.length) {
      try {
        const response = await fetch(cfg.apiBase.replace(/\/$/, '') + '/api/status', { cache: 'no-store' });
        if (response.ok) {
          const status = await response.json();
          set('[data-online]', String(status.players ?? 0));
          const list = document.querySelector('[data-servers]');
          if (list) {
            list.innerHTML = '';
            (status.servers || []).forEach(server => {
              const row = document.createElement('div');
              row.style.display = 'flex';
              row.style.justifyContent = 'space-between';
              row.style.fontSize = '13px';
              row.style.padding = '4px 0';
              row.style.borderTop = '1px dashed #33291a';
              const name = document.createElement('span');
              name.textContent = server.name || ('服务器 ' + server.id);
              const badge = document.createElement('span');
              badge.className = 'badge' + (server.isOnline ? '' : ' off');
              badge.textContent = server.isOnline ? ('在线 ' + server.players + '/' + server.maximumPlayers) : '维护中';
              name.append(badge);
              row.append(name);
              list.append(row);
            });
          }
          return;
        }
      } catch { }
      set('[data-online]', '–');
    } else if (onlineNodes.length) {
      set('[data-online]', '—');
    }
  });
})();
