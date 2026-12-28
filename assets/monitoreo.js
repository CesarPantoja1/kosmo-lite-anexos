(() => {
  // La tabla también está disponible sin JavaScript y al abrir el sitio sin conexión.
  const plot = document.getElementById('serie-piloto');
  const rows = [...document.querySelectorAll('#pilot-rows tr')];
  if (!plot || !rows.length) return;
  const samples = rows.map(row => {
    const [time, short, long, ram, phase] = [...row.cells].map(cell => cell.textContent);
    const labels = [short + ' %', long + ' %', ram + ' GiB'];
    return {time, phase, labels, values: [short, long, ram].map(v => Number(v.replace(',', '.')))};
  });
  const svg = plot.querySelector('svg');
  const range = plot.querySelector('input');
  const values = plot.querySelectorAll('.pilot-values b');
  const jumps = [...plot.querySelectorAll('button[data-time]')];
  const clock = document.getElementById('sample-clock');
  const phase = document.getElementById('sample-phase');
  const details = document.getElementById('muestras-piloto');
  const series = ['cpu-short', 'cpu-long', 'ram'];
  const last = samples.length - 1;
  let x, y, cursor, points;
  let index = samples.findIndex(s => s.time === '15:51:00');
  range.max = last;
  plot.hidden = false;

  function add(tag, attrs, text) {
    const el = document.createElementNS(svg.namespaceURI, tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    if (text != null) el.textContent = text;
    svg.append(el);
    return el;
  }

  function select(i) {
    rows[index]?.classList.remove('is-current');
    index = Math.max(0, Math.min(last, i));
    const sample = samples[index];
    range.value = index;
    range.setAttribute('aria-valuetext', [sample.time, sample.phase, 'CPU de un minuto ' + sample.labels[0],
      'CPU de cinco minutos ' + sample.labels[1], 'RAM ' + sample.labels[2]].join('. '));
    clock.textContent = sample.time;
    phase.textContent = sample.phase;
    values.forEach((node, j) => { node.textContent = sample.labels[j]; });
    jumps.forEach(button => button.setAttribute('aria-pressed', button.dataset.time === sample.time));
    cursor.setAttribute('transform', 'translate(' + x(index) + ' 0)');
    points.forEach((point, j) => {
      point.setAttribute('cx', x(index));
      point.setAttribute('cy', y(j, sample.values[j]));
    });
    rows[index].classList.add('is-current');
  }

  function draw() {
    const width = svg.clientWidth;
    if (!width) return;
    const left = 41, right = width - 15;
    const mobile = width < 540;
    x = i => left + (right - left) * i / last;
    y = (j, v) => j < 2 ? 145 - v * 3.0 : 299 - (v - 5) * 35;
    svg.setAttribute('viewBox', '0 0 ' + width + ' 330');
    svg.replaceChildren();
    for (const [j, ticks] of [[0, [0, 10, 20, 30, 40]], [2, [5, 6, 7, 8]]]) {
      add('text', {x: 0, y: j === 0 ? 11 : 176}, j === 0 ? 'CPU (%)' : 'RAM (GiB)');
      for (const v of ticks) {
        const h = y(j, v);
        add('line', {x1: left, x2: right, y1: h, y2: h, class: 'grid'});
        add('text', {x: left - 9, y: h + 4, 'text-anchor': 'end'}, v);
      }
    }
    const ticks = mobile ? [0, 60, last] : [0, 20, 40, 60, 80, 100, last];
    for (const i of ticks) {
      add('text', {x: x(i), y: 322, 'text-anchor': i === 0 ? 'start' : i === last ? 'end' : 'middle'}, samples[i].time);
    }
    series.forEach((name, j) => {
      const coords = samples.map((s, i) => x(i).toFixed(2) + ',' + y(j, s.values[j]).toFixed(2));
      add('polyline', {class: name, points: coords.join(' ')});
    });
    cursor = add('path', {class: 'cursor', d: 'M0 23V145 M0 194V299'});
    points = series.map(name => add('circle', {r: 5, class: name}));
    select(index);
  }

  range.addEventListener('input', () => select(range.valueAsNumber));
  jumps.forEach(btn => btn.addEventListener('click', () => select(samples.findIndex(s => s.time === btn.dataset.time))));
  function pick(e) {
    const pixel = e.clientX - svg.getBoundingClientRect().left;
    select(Math.round(last * (pixel - x(0)) / (x(last) - x(0))));
  }
  svg.addEventListener('pointerdown', pick);
  svg.addEventListener('pointermove', e => { if (e.buttons === 1) pick(e); });
  function reveal() {
    if (location.hash === '#lecturas') details.open = true;
  }
  function centerRow() {
    const box = details.querySelector('.table-wrap');
    if (!details.open) return;
    box.scrollTop += rows[index].getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2;
  }
  details.addEventListener('toggle', centerRow);
  plot.nextElementSibling.querySelector('a[href="#lecturas"]').addEventListener('click', () => {
    details.open = true;
    centerRow();
  });
  window.addEventListener('hashchange', reveal);
  draw();
  reveal();
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(svg);
  else window.addEventListener('resize', draw);
})();
