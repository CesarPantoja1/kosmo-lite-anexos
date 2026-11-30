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
  const toc=[...document.querySelectorAll('[data-section]')];
  function setActive(){const here=toc.filter(a=>document.getElementById(a.dataset.section).getBoundingClientRect().top<=140).at(-1)||toc[0];for(const a of toc)a.classList.toggle('active',a===here);}
  if(toc.length){setActive();let pending=false;addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;setActive();});}}, {passive:true});}
  const bar=document.querySelector('.run-filters');
  if(bar){const table=document.querySelector('.run-table'), rows=[...document.querySelectorAll('#run-rows tr')],flow=bar.querySelector('#flow'),state=bar.querySelector('#state');
    bar.hidden=false;
    function filter(open){let n=0;for(const row of rows){row.hidden=Boolean(flow.value&&row.dataset.flow!==flow.value||state.value&&row.dataset.state!==state.value);if(!row.hidden)n++;}bar.querySelector('output').textContent=n+' de '+rows.length+' ejecuciones';if(open)table.open=true;}
    bar.addEventListener('change',()=>filter(true));filter(false);}
})();
