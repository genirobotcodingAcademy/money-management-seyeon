/* Small progressive enhancements kept separate from the core ledger. */
(() => {
  const labels = ['\ub0a0\uc9dc', '\uce74\ud14c\uace0\ub9ac', '\uc9c0\ucd9c \uc885\ub958', '\uc0ac\uc6a9\ucc98 \ub610\ub294 \uba54\ubaa8', '\uae08\uc561'];
  const ids = ['date-label', 'category-label', 'kind-label', 'memo-label', 'amount-label'];
  const transactionDialog = document.getElementById('transaction-dialog');
  const observer = new MutationObserver(() => {
    if (!transactionDialog.open) return;
    ids.forEach((id, index) => {
      const label = document.getElementById(id);
      if (label && !label.querySelector('.visible-label')) {
        const text = document.createElement('span');
        text.className = 'visible-label';
        text.textContent = labels[index];
        label.prepend(text);
      }
    });
  });
  observer.observe(transactionDialog, { attributes: true });

  const dataButton = document.getElementById('data-settings');
  const originalOpen = dataButton.onclick;
  dataButton.onclick = () => {
    originalOpen();
    const fields = document.getElementById('settings-fields');
    const extra = document.createElement('div');
    extra.id = 'category-extra';
    extra.innerHTML = '<hr><p>\uce74\ud14c\uace0\ub9ac \ucd94\uac00</p><label>\uc0c8 \uc9c0\ucd9c \uce74\ud14c\uace0\ub9ac<input id="quick-expense-category"></label><label>\uc0c8 \uc218\uc785 \uce74\ud14c\uace0\ub9ac<input id="quick-income-category"></label>';
    fields.append(extra);
  };

  document.getElementById('settings-form').addEventListener('submit', () => {
    const dialog = document.getElementById('settings-dialog');
    if (dialog.dataset.kind !== 'data') return;
    const expense = document.getElementById('quick-expense-category')?.value.trim();
    const income = document.getElementById('quick-income-category')?.value.trim();
    if (!expense && !income) return;
    const raw = localStorage.getItem('cozy-ledger-v2');
    if (!raw) return;
    const data = JSON.parse(raw);
    data.cats ??= { income: [], expense: [] };
    if (expense && !data.cats.expense.includes(expense)) data.cats.expense.push(expense);
    if (income && !data.cats.income.includes(income)) data.cats.income.push(income);
    localStorage.setItem('cozy-ledger-v2', JSON.stringify(data));
    setTimeout(() => location.reload(), 0);
  }, true);
  const form = document.getElementById('transaction-form');
  form.addEventListener('submit', (event) => {
    const raw = document.getElementById('record-amount').value;
    const amount = Number(String(raw).replace(/[^0-9]/g, '')) || 0;
    if (amount > 100000000) {
      event.preventDefault();
      event.stopImmediatePropagation();
      alert('1\uc5b5 \uc6d0\uc744 \ucd08\uacfc\ud558\ub294 \uae08\uc561\uc740 \uae30\ub85d\ud560 \uc218 \uc5c6\uc5b4\uc694.');
    }
  }, true);
  const sampleIds = new Set(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']);
  const stored = localStorage.getItem('cozy-ledger-v2');
  if (!stored) {
    localStorage.setItem('cozy-ledger-v2', JSON.stringify({
      initialBalance: 0,
      goal: { name: '\ub098\uc758 \ubaa9\ud45c', amount: 1000000 },
      cats: { income: ['\uc6d4\uae09', '\uc6a9\ub3c8', '\ubd80\uc218\uc785', '\ud658\uae09', '\uae30\ud0c0'], expense: ['\uc2dd\ube44', '\uad50\ud1b5', '\uc0dd\ud65c', '\uc1fc\ud551', '\ubb38\ud654', '\uac74\uac15', '\uc8fc\uac70', '\uad50\uc721', '\uae30\ud0c0'] },
      budgets: {}, transactions: []
    }));
    location.reload();
  } else {
    const data = JSON.parse(stored);
    const transactions = Array.isArray(data.transactions) ? data.transactions : [];
    const cleaned = transactions.filter(item => !sampleIds.has(item.id));
    if (cleaned.length !== transactions.length) {
      data.transactions = cleaned;
      localStorage.setItem('cozy-ledger-v2', JSON.stringify(data));
      location.reload();
    }
  }
  const openNewRecord = (type) => {
    const ledger = JSON.parse(localStorage.getItem('cozy-ledger-v2') || '{}');
    const categories = ledger.cats?.[type] || (type === 'income' ? ['\uc6d4\uae09', '\uae30\ud0c0'] : ['\uc2dd\ube44', '\uae30\ud0c0']);
    document.getElementById('record-id').value = '';
    document.getElementById('record-type').value = type;
    document.getElementById('record-date').value = new Date().toISOString().slice(0, 10);
    document.getElementById('record-category').innerHTML = categories.map(category => `<option>${category}</option>`).join('');
    document.getElementById('record-kind').value = 'variable';
    document.getElementById('record-kind').options[0].text = '\ubcc0\ub3d9\ube44';
    document.getElementById('record-kind').options[1].text = '\uace0\uc815\ube44';
    document.getElementById('record-memo').value = '';
    document.getElementById('record-amount').value = '';
    document.getElementById('form-label').textContent = type === 'income' ? 'NEW INCOME' : 'NEW EXPENSE';
    document.getElementById('form-title').textContent = type === 'income' ? '\uc218\uc785 \uae30\ub85d' : '\uc9c0\ucd9c \uae30\ub85d';
    document.getElementById('transaction-submit').textContent = '\uae30\ub85d \uc800\uc7a5\ud558\uae30';
    document.getElementById('transaction-dialog').showModal();
  };
  document.getElementById('add-income').onclick = () => openNewRecord('income');
  document.getElementById('add-expense').onclick = () => openNewRecord('expense');
  const alertStyle = document.createElement('style');
  alertStyle.textContent = '.alert-panel{border-color:#efd2aa}.alert-item{display:flex;gap:10px;align-items:flex-start;padding:11px 0;border-bottom:1px solid #ece3d8}.alert-item:last-child{border:0}.alert-icon{font-size:18px}.alert-item b{display:block;font-size:13px}.alert-item span{display:block;color:#877b72;font-size:12px;margin-top:3px}.alert-item.danger b{color:#c54f49}.alert-item.warn b{color:#a97625}';
  document.head.append(alertStyle);
  const alertPanel = document.createElement('article');
  alertPanel.className = 'panel alert-panel';
  alertPanel.innerHTML = '<div class="panel-heading"><div><p class="section-kicker">SPENDING ALERT</p><h2>\uc9c0\ucd9c \uc54c\ub9bc</h2></div><span class="muted">\uc608\uc0b0 \uae30\uc900</span></div><div id="spending-alerts"></div>';
  document.querySelector('.bottom-grid').append(alertPanel);
  const renderAlerts = () => {
    let data;
    try { data = JSON.parse(localStorage.getItem('cozy-ledger-v2') || '{}'); } catch { data = {}; }
    const budgets = data.budgets || {};
    const date = new Date();
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const spent = {};
    (data.transactions || []).filter(item => item.type === 'expense' && item.date?.startsWith(month)).forEach(item => { spent[item.category] = (spent[item.category] || 0) + item.amount; });
    const alerts = Object.entries(budgets).map(([category, budget]) => ({ category, budget, value: spent[category] || 0, rate: budget ? Math.round((spent[category] || 0) / budget * 100) : 0 })).filter(item => item.rate >= 80).sort((a, b) => b.rate - a.rate);
    const target = document.getElementById('spending-alerts');
    if (!alerts.length) { target.innerHTML = '<div class="empty-state">\uc124\uc815\ud55c \uc608\uc0b0\uc758 80%\ub97c \ub118\uc740 \ud56d\ubaa9\uc774 \uc5c6\uc5b4\uc694.</div>'; return; }
    target.innerHTML = alerts.map(item => {
      const over = item.rate >= 100;
      const title = over ? `${item.category} \uc608\uc0b0\uc744 \ucd08\uacfc\ud588\uc5b4\uc694` : `${item.category} \uc608\uc0b0\uc758 ${item.rate}%\ub97c \uc0ac\uc6a9\ud588\uc5b4\uc694`;
      const format = n => '\u20a9' + Math.round(n).toLocaleString('ko-KR');
      return `<div class="alert-item ${over ? 'danger' : 'warn'}"><div class="alert-icon">${over ? '\u26a0\ufe0f' : '\ud83d\udca1'}</div><div><b>${title}</b><span>${format(item.value)} / ${format(item.budget)}</span></div></div>`;
    }).join('');
  };
  renderAlerts();
  document.getElementById('transaction-form').addEventListener('submit', () => setTimeout(renderAlerts, 0));
  document.getElementById('settings-form').addEventListener('submit', () => setTimeout(renderAlerts, 0));
  const fields = document.getElementById('settings-fields');
  fields.addEventListener('click', event => {
    if (event.target.id === 'export-data') localStorage.setItem('cozy-ledger-last-backup', new Date().toISOString());
    if (event.target.id === 'reset-data' && confirm('\ubaa8\ub4e0 \uae30\ub85d\uacfc \uc124\uc815\uc744 \uc0ad\uc81c\ud560\uae4c\uc694? \uc774 \uc791\uc5c5\uc740 \ub418\ub3cc\ub9b4 \uc218 \uc5c6\uc5b4\uc694.')) {
      localStorage.removeItem('cozy-ledger-v2');
      location.reload();
    }
  });
  const originalDataOpen = dataButton.onclick;
  dataButton.onclick = () => {
    originalDataOpen();
    const actions = document.querySelector('#settings-fields .setting-option');
    if (actions && !document.getElementById('reset-data')) {
      const reset = document.createElement('button');
      reset.type = 'button'; reset.id = 'reset-data'; reset.textContent = '\ubaa8\ub4e0 \ub370\uc774\ud130 \ucd08\uae30\ud654';
      actions.append(reset);
    }
    const note = document.createElement('p');
    note.className = 'muted';
    note.textContent = localStorage.getItem('cozy-ledger-last-backup') ? `\ub9c8\uc9c0\ub9c9 \ubc31\uc5c5: ${new Date(localStorage.getItem('cozy-ledger-last-backup')).toLocaleString('ko-KR')}` : '\uc544\uc9c1 \ubc31\uc5c5\ud55c \uae30\ub85d\uc774 \uc5c6\uc5b4\uc694.';
    document.getElementById('settings-fields').append(note);
  };
})();
