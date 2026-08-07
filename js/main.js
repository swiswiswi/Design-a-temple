// 首頁：讀取 artifacts.json，依三大展區渲染卡片牆
(async function () {
  const zonesEl = document.getElementById('zones');
  const navEl = document.getElementById('zone-nav');

  let data;
  try {
    const res = await fetch('data/artifacts.json');
    if (!res.ok) throw new Error(res.status);
    data = await res.json();
  } catch (err) {
    zonesEl.innerHTML =
      '<p class="empty-hint">無法載入資料（data/artifacts.json）。請以本機伺服器開啟網站。</p>';
    console.error('載入 artifacts.json 失敗：', err);
    return;
  }

  // 網站標題
  if (data.siteTitle) {
    document.getElementById('site-title').textContent = data.siteTitle;
    document.title = data.siteTitle;
  }
  if (data.siteSubtitle) {
    document.getElementById('site-subtitle').textContent = data.siteSubtitle;
  }

  const zones = data.zones || [];
  const artifacts = data.artifacts || [];

  // 導覽錨點
  navEl.innerHTML = zones
    .map((z) => `<a href="#${z.id}">${z.name}</a>`)
    .join('');

  // 各展區區塊（同展區內再依「展櫃」分組，組間畫分隔線）
  zonesEl.innerHTML = zones
    .map((zone) => {
      const items = artifacts.filter((a) => a.zone === zone.id);
      let body;
      if (!items.length) {
        body = '<p class="empty-hint">此展區尚未加入展品。</p>';
      } else {
        // 依出現順序將「連續同展櫃」的文物歸為一組
        const groups = [];
        items.forEach((a) => {
          const cab = a.cabinet || '';
          const last = groups[groups.length - 1];
          if (last && last.cabinet === cab) {
            last.items.push(a);
          } else {
            groups.push({ cabinet: cab, items: [a] });
          }
        });
        // 每組一個卡片牆，組與組之間插入分隔線
        body = groups
          .map((g) => `<div class="card-grid">${g.items.map(cardHTML).join('')}</div>`)
          .join('<hr class="cabinet-divider">');
      }
      return `
        <section class="zone" id="${zone.id}">
          <h2 class="zone-title">${zone.name}</h2>
          ${body}
        </section>`;
    })
    .join('');

  function cardHTML(a) {
    return `
      <a class="card" href="artifact.html?id=${encodeURIComponent(a.id)}">
        <img class="card-img" src="${a.image}" alt="${a.name}" loading="lazy">
        <div class="card-body">
          <h3 class="card-name">${a.name}</h3>
        </div>
      </a>`;
  }
})();
