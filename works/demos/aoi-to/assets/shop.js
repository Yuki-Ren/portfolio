(() => {
  'use strict';
  const find = selector => document.querySelector(selector);
  const japan = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const rows = [...document.querySelectorAll('.hours tbody tr')];
  const holiday = find('.holiday');
  const {from, until} = holiday.dataset;
  const summary = find('.today');
  const note = find('.short');
  note.replaceChildren(...[...holiday.querySelector('.reason').childNodes].map(el => el.cloneNode(true)));

  // 暦日だけをUTCの午前0時で表し、端末のタイムゾーンに左右されずに日を送る。
  const dateKey = day => day.toISOString().slice(0, 10);
  const rowFor = day => rows[(day.getUTCDay() + 6) % 7];
  const special = day => dateKey(day) >= from && dateKey(day) < until;
  const closed = day => special(day) || rowFor(day).hasAttribute('data-closed');
  let lastDate;
  function refresh() {
    const key = japan.format(new Date());
    if (lastDate === key) return;
    lastDate = key;
    const today = new Date(key + 'T00:00:00Z');
    note.hidden = holiday.hidden = key >= until;
    for (const row of rows) {
      row.removeAttribute('aria-current');
      row.querySelector('.marker').hidden = true;
      row.querySelector('.normal').hidden = false;
      row.querySelector('.special')?.remove();
    }
    const row = rowFor(today);
    row.setAttribute('aria-current','date');
    row.querySelector('.marker').hidden = false;
    if (special(today)) {
      row.querySelector('.normal').hidden = true;
      const label = document.createElement('span');
      label.className = 'special';
      label.textContent = holiday.querySelector('h3').textContent;
      row.cells[1].append(label);
    }
    summary.classList.toggle('off', closed(today));
    summary.querySelector('small').hidden = closed(today);
    summary.querySelector('strong').textContent = closed(today) ? '今日はお休み。' : '今日の営業';
    const hours = summary.querySelector('b');
    if (!closed(today)) {
      hours.textContent = row.querySelector('.normal').textContent;
      return;
    }
    const next = new Date(today);
    do { next.setUTCDate(next.getUTCDate() + 1); } while (closed(next));
    const day = rowFor(next).querySelector('.day').textContent;
    const when = special(today) || next-today > 2*86400000
      ? (next.getUTCMonth()+1)+'月'+next.getUTCDate()+'日（'+day[0]+'）' : day;
    const start = rowFor(next).querySelector('.normal').textContent.split('〜')[0];
    hours.textContent = '次は'+when+' ';
    const time = document.createElement('span');
    time.textContent = start+'から';
    hours.append(time);
  }
  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);
  setInterval(refresh, 30000);

  const status = find('[role=status]');
  let timer;
  document.addEventListener('touchstart', () => {}, {passive:true});
  document.querySelectorAll('main button, footer button').forEach(button => {
    button.addEventListener('click', () => {
      clearTimeout(timer);
      status.classList.toggle('top', button.getBoundingClientRect().bottom > innerHeight - 96);
      status.textContent = '見本のため、つながりません';
      timer = setTimeout(() => {status.textContent = '';}, 3200);
    });
  });
})();
