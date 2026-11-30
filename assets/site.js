(() => {
  const dialog = document.getElementById('buscar');
  const launcher = document.querySelector('.search-launch');
  const query = document.getElementById('consulta');
  const hits = document.getElementById('hits');
  const count = document.getElementById('search-count');
  const normal = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const entries = (window.KOSMO_INDEX || []).map(entry => ({...entry,title:normal(entry.t), hay:normal([entry.t,entry.k,entry.p].join(' '))}));
  function results() {
    const words = normal(query.value.trim()).split(/\s+/).filter(Boolean);
    const matches = words.length ? entries.filter(e => words.every(w => e.hay.includes(w))).sort((a,b) => words.filter(w=>b.title.includes(w)).length-words.filter(w=>a.title.includes(w)).length || a.rank-b.rank) : entries.filter(e=>e.rank===0);
    hits.replaceChildren();
    count.textContent = !words.length ? 'Explorar por anexo' : matches.length ? matches.length+' coincidencia'+(matches.length===1?'':'s') : 'Sin coincidencias. Prueba con EC2, pruebas de humo o Grafana.';
    for (const result of matches) {
      const li=document.createElement('li'), a=document.createElement('a'), k=document.createElement('small');
      a.href=result.u; k.textContent=result.k; a.append(result.t,k);li.append(a);hits.append(li);
    }
  }
  if (dialog && typeof dialog.showModal==='function' && entries.length) {
    launcher.hidden=false;
    function openSearch(){if(dialog.open)return;query.value='';results();dialog.showModal();query.focus();}
    launcher.addEventListener('click',openSearch);
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        dialog.close();
      }
    });
    dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
    hits.addEventListener('click',e=>{if(e.target.closest('a'))dialog.close();});
    query.addEventListener('input',results);
    query.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();hits.querySelector('a')?.focus();}else if(e.key==='Enter'&&query.value.trim()){const a=hits.querySelector('a');if(a){e.preventDefault();a.click();}}});
    document.addEventListener('keydown',e=>{if((e.key==='/'&&!e.ctrlKey&&!e.metaKey || (e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')&&!dialog.open&&!e.target.matches('input,textarea,select,[contenteditable=true]')){e.preventDefault();openSearch();}});
  }
  const nav=document.querySelector('.docnav');
  if(nav){ const mobile=matchMedia('(max-width:760px)'); const fold=()=>{nav.open=!mobile.matches;};fold();mobile.addEventListener('change',fold);nav.addEventListener('click',e=>{if(mobile.matches&&e.target.closest('a'))nav.open=false;});}
  const evidenceLinks = document.querySelectorAll('.evidence figure > a');
  if (evidenceLinks.length && typeof document.createElement('dialog').showModal === 'function') {
    const viewer = document.createElement('dialog');
    viewer.className = 'evidence-viewer';
    viewer.setAttribute('aria-labelledby', 'evidence-title');
    viewer.innerHTML = `
      <div class="evidence-viewer-layout">
        <header class="evidence-toolbar">
          <h2 id="evidence-title"></h2>
          <button type="button" autofocus>Cerrar <span aria-hidden="true">×</span></button>
        </header>
        <div class="evidence-stage"><img alt=""></div>
        <div class="evidence-caption">
          <p></p>
          <a target="_blank" rel="noopener">Abrir original <span aria-hidden="true">↗</span></a>
        </div>
      </div>`;
    document.body.append(viewer);

    const title = viewer.querySelector('h2');
    const closeButton = viewer.querySelector('button');
    const image = viewer.querySelector('img');
    const caption = viewer.querySelector('p');
    const original = viewer.querySelector('a');
    let opener;

    for (const link of evidenceLinks) {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const preview = link.querySelector('img');
        const figure = link.closest('figure');
        title.textContent = link.getAttribute('aria-label')?.replace(/^Abrir captura completa: /, '') || 'Evidencia ampliada';
        caption.textContent = figure.querySelector('figcaption').textContent;
        image.alt = preview.alt;
        image.src = link.href;
        original.href = link.href;
        opener = link;
        viewer.showModal();
      });
    }

    closeButton.addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', event => {
      if (event.target === viewer) viewer.close();
    });
    viewer.addEventListener('close', () => {
      image.removeAttribute('src');
      opener?.focus({preventScroll: true});
    });
  }

  const toc = [...document.querySelectorAll('[data-section]')];
  function setActive() {
    const pageEnd = scrollY > 0 && Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight;
    const current = pageEnd
      ? toc.at(-1)
      : toc.filter(link => document.getElementById(link.dataset.section).getBoundingClientRect().top <= 140).at(-1) || toc[0];
    for (const link of toc) link.classList.toggle('active', link === current);
  }
  if (toc.length) {
    setActive();
    let pending = false;
    addEventListener('scroll', () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        setActive();
      });
    }, {passive: true});
    addEventListener('resize', setActive);
  }
  const bar=document.querySelector('.run-filters');
  if(bar){const table=document.querySelector('.run-table'), rows=[...document.querySelectorAll('#run-rows tr')],flow=bar.querySelector('#flow'),state=bar.querySelector('#state');
    bar.hidden=false;
    function filter(open){let n=0;for(const row of rows){row.hidden=Boolean(flow.value&&row.dataset.flow!==flow.value||state.value&&row.dataset.state!==state.value);if(!row.hidden)n++;}bar.querySelector('output').textContent=n+' de '+rows.length+' ejecuciones';if(open)table.open=true;}
    bar.addEventListener('change',()=>filter(true));filter(false);}
})();
