// 介紹頁：依網址參數 ?id= 載入單一文物，顯示大圖＋資料欄＋內嵌 PDF
(async function () {
  const el = document.getElementById('artifact');
  const id = new URLSearchParams(location.search).get('id');

  if (!id) {
    el.innerHTML = '<p class="empty-hint">未指定文物編號。</p>';
    return;
  }

  let data;
  try {
    const res = await fetch('data/artifacts.json');
    if (!res.ok) throw new Error(res.status);
    data = await res.json();
  } catch (err) {
    el.innerHTML =
      '<p class="empty-hint">無法載入資料（data/artifacts.json）。請以本機伺服器開啟網站。</p>';
    console.error('載入 artifacts.json 失敗：', err);
    return;
  }

  const a = (data.artifacts || []).find((x) => x.id === id);
  if (!a) {
    el.innerHTML = `<p class="empty-hint">找不到編號為「${id}」的文物。</p>`;
    return;
  }

  const zone = (data.zones || []).find((z) => z.id === a.zone);
  const zoneName = zone ? zone.name : '';
  document.title = a.name;

  // 基本資料欄
  const fields = a.fields || {};
  const rows = Object.keys(fields)
    .map((k) => `<tr><th>${k}</th><td>${renderFieldValue(fields[k])}</td></tr>`)
    .join('');

  // 一般文字直接顯示；若是打勾欄位（含 options）則畫成 □／■ 選項
  function renderFieldValue(v) {
    if (v && typeof v === 'object' && Array.isArray(v.options)) {
      const checked = Array.isArray(v.checked) ? v.checked : [];
      return (
        '<div class="checkbox-group">' +
        v.options
          .map((opt) => {
            const on = checked.includes(opt);
            return `<span class="cbx ${on ? 'is-checked' : ''}">${on ? '■' : '□'} ${opt}</span>`;
          })
          .join('') +
        '</div>'
      );
    }
    return v;
  }

  // 文物介紹（若有；可為字串或段落陣列）
  let descBlock = '';
  if (a.description) {
    const paras = Array.isArray(a.description) ? a.description : [a.description];
    descBlock = `
      <section class="desc-section">
        <h3>文物介紹</h3>
        ${paras.map((p) => `<p>${p}</p>`).join('')}
      </section>`;
  }

  // 內嵌 PDF（若有）
  const pdfBlock = a.pdf
    ? `
      <section class="pdf-section">
        <h3>完整檔案</h3>
        <iframe class="pdf-frame" src="${a.pdf}#view=FitH" title="${a.name} PDF 檔案"></iframe>
        <p class="pdf-fallback">若上方無法顯示，請
          <a href="${a.pdf}" target="_blank" rel="noopener">點此開新分頁檢視 PDF</a>。
        </p>
      </section>`
    : '';

  el.innerHTML = `
    <div class="artifact-head">
      <img class="artifact-photo" src="${a.image}" alt="${a.name}">
      <div class="artifact-info">
        ${zoneName ? `<span class="artifact-zone-tag">${zoneName}</span>` : ''}
        <h2>${a.name}</h2>
        <table class="field-table"><tbody>${rows}</tbody></table>
      </div>
    </div>
    ${descBlock}
    ${pdfBlock}
  `;
})();
