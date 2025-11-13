// Dashboard Builder - front-end
const board = document.getElementById('board');
const inspector = document.getElementById('inspector');
const btnSave = document.getElementById('btnSave');
const btnLoad = document.getElementById('btnLoad');
const addText = document.getElementById('addText');
const addImage = document.getElementById('addImage');
const addChart = document.getElementById('addChart');
const imageFile = document.getElementById('imageFile');

const API_BASE = '../api';

let selected = null;
let zCounter = 2;
let charts = {}; // id -> Chart instance

function uid(prefix='w') {
  return prefix + Math.random().toString(36).slice(2,10);
}

function px(n){ return Math.max(0, Math.round(n)) + 'px'; }

function makeWidget({type='text', x=60, y=60, w=320, h=180, content=null}) {
  const id = uid();
  const el = document.createElement('div');
  el.className = 'widget ' + type;
  el.dataset.id = id;
  el.style.left = px(x);
  el.style.top = px(y);
  el.style.width = px(w);
  el.style.height = px(h);
  el.style.zIndex = zCounter++;

  const bar = document.createElement('div');
  bar.className = 'bar';
  const title = document.createElement('div');
  title.className = 'title';
  title.textContent = type.toUpperCase();
  const tools = document.createElement('div');
  tools.className = 'tools';
  const btnDel = document.createElement('button');
  btnDel.title = 'Delete';
  btnDel.textContent = '🗑';
  tools.appendChild(btnDel);
  bar.appendChild(title);
  bar.appendChild(tools);

  const body = document.createElement('div');
  body.className = 'body';

  el.appendChild(bar);
  el.appendChild(body);
  board.appendChild(el);

  // Content by type
  if (type === 'text') {
    body.contentEditable = 'true';
    body.innerHTML = content?.html || `<h1>Communicate with space using artificial intelligence &amp; machine learning.</h1><p>Simple as that.</p>`;
  } else if (type === 'image') {
    const img = document.createElement('img');
    img.src = content?.src || 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1000&q=60&auto=format&fit=crop';
    body.appendChild(img);
  } else if (type === 'chart') {
    const c = document.createElement('canvas');
    c.width = 400; c.height = 200;
    body.appendChild(c);
    // default chart data
    const cfg = content?.config || {
      type: 'bar',
      data: {
        labels: ['Jan','Feb','Mar','Apr','May','Jun'],
        datasets: [{
          label: 'Revenue',
          data: Array.from({length:6}, () => Math.round(Math.random()*100)+20)
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: {labels: {color: '#e8eefc'}} } , scales: { x: { ticks: {color:'#cfd7f2'}}, y: { ticks: {color:'#cfd7f2'}} } }
    };
    const ctx = c.getContext('2d');
    const chart = new Chart(ctx, cfg);
    charts[id] = chart;
    // store on element for save
    el._chartConfig = cfg;
  }

  // Select + delete
  el.addEventListener('mousedown', () => select(el));
  btnDel.addEventListener('click', (e) => {
    e.stopPropagation();
    if (charts[el.dataset.id]) { charts[el.dataset.id].destroy(); delete charts[el.dataset.id]; }
    el.remove();
    selected = null;
    renderInspector();
  });

  // Draggable/Resizable via interact.js
  interact(el).draggable({
    allowFrom: '.bar',
    listeners: {
      move (event) {
        const target = event.target;
        const x = (parseFloat(target.getAttribute('data-x')) || 0) + event.dx;
        const y = (parseFloat(target.getAttribute('data-y')) || 0) + event.dy;
        target.style.transform = `translate(${x}px, ${y}px)`;
        target.setAttribute('data-x', x);
        target.setAttribute('data-y', y);
      },
      end (event) {
        const t = event.target;
        const x = parseFloat(t.getAttribute('data-x')) || 0;
        const y = parseFloat(t.getAttribute('data-y')) || 0;
        t.style.left = px(t.offsetLeft + x);
        t.style.top = px(t.offsetTop + y);
        t.style.transform = '';
        t.setAttribute('data-x', 0);
        t.setAttribute('data-y', 0);
      }
    }
  }).resizable({
    edges: { left: true, right: true, bottom: true, top: true },
    listeners: {
      move (event) {
        let { x, y } = event.target.dataset
        x = (parseFloat(x) || 0) + event.deltaRect.left
        y = (parseFloat(y) || 0) + event.deltaRect.top

        Object.assign(event.target.style, {
          width: `${event.rect.width}px`,
          height: `${event.rect.height}px`,
          transform: `translate(${x}px, ${y}px)`
        })

        Object.assign(event.target.dataset, { x, y })
      },
      end (event) {
        const t = event.target
        const x = parseFloat(t.dataset.x) || 0
        const y = parseFloat(t.dataset.y) || 0
        t.style.left = px(t.offsetLeft + x)
        t.style.top = px(t.offsetTop + y)
        t.style.transform = ''
        t.dataset.x = 0
        t.dataset.y = 0
        // Trigger chart resize if needed
        const id = t.dataset.id
        if (charts[id]) charts[id].resize()
      }
    },
    modifiers: [
      interact.modifiers.restrictEdges({ outer: 'parent' }),
      interact.modifiers.restrictSize({ min: { width: 160, height: 100 } })
    ]
  });

  return el;
}

function select(el) {
  document.querySelectorAll('.widget').forEach(w => w.classList.remove('selected'));
  selected = el;
  if (selected) { selected.classList.add('selected'); selected.style.zIndex = zCounter++; }
  renderInspector();
}

function renderInspector() {
  inspector.innerHTML = '';
  if (!selected) {
    inspector.innerHTML = '<div class="muted">No selection</div>';
    return;
  }
  const type = selected.classList.contains('text') ? 'text'
    : selected.classList.contains('image') ? 'image' : 'chart';

  const rows = [];
  const pos = document.createElement('div');
  pos.className = 'row';
  pos.innerHTML = `
    <label>Left</label><input id="inpLeft" type="number" value="${parseInt(selected.style.left)}">
  `;
  inspector.appendChild(pos);
  const pos2 = document.createElement('div');
  pos2.className = 'row';
  pos2.innerHTML = `
    <label>Top</label><input id="inpTop" type="number" value="${parseInt(selected.style.top)}">
  `;
  inspector.appendChild(pos2);
  const sizeW = document.createElement('div');
  sizeW.className = 'row';
  sizeW.innerHTML = `<label>Width</label><input id="inpW" type="number" value="${parseInt(selected.style.width)}">`;
  inspector.appendChild(sizeW);
  const sizeH = document.createElement('div');
  sizeH.className = 'row';
  sizeH.innerHTML = `<label>Height</label><input id="inpH" type="number" value="${parseInt(selected.style.height)}">`;
  inspector.appendChild(sizeH);

  if (type === 'text') {
    const fs = document.createElement('div');
    fs.className = 'row';
    fs.innerHTML = `<label>Font size</label><input id="inpFS" type="number" value="24">`;
    inspector.appendChild(fs);

    inspector.querySelector('#inpFS').addEventListener('change', e=>{
      const pxv = parseInt(e.target.value)||24;
      selected.querySelector('.body').style.fontSize = pxv+'px';
    });
  }
  // Bind inputs
  inspector.querySelector('#inpLeft').addEventListener('change', e=> selected.style.left = px(parseInt(e.target.value)||0));
  inspector.querySelector('#inpTop').addEventListener('change', e=> selected.style.top = px(parseInt(e.target.value)||0));
  inspector.querySelector('#inpW').addEventListener('change', e=> { selected.style.width = px(parseInt(e.target.value)||100); const id=selected.dataset.id; if (charts[id]) charts[id].resize(); });
  inspector.querySelector('#inpH').addEventListener('change', e=> { selected.style.height = px(parseInt(e.target.value)||100); const id=selected.dataset.id; if (charts[id]) charts[id].resize(); });
}

// Toolbar actions
addText.addEventListener('click', ()=> {
  const el = makeWidget({type:'text', x:80, y:80, w:560, h:180});
  select(el);
});

addImage.addEventListener('click', ()=> imageFile.click());
imageFile.addEventListener('change', async (e)=>{
  if (!e.target.files.length) return;
  const fd = new FormData();
  fd.append('file', e.target.files[0]);
  const res = await fetch(`${API_BASE}/upload.php`, { method:'POST', body: fd });
  const json = await res.json();
  if (!json.ok) { alert(json.error || 'Upload failed'); return; }
  const el = makeWidget({ type:'image', w:320, h:220, x:120, y:120, content:{ src: json.path }});
  // use relative path so it works when deployed
  el.querySelector('img').src = json.path;
  select(el);
  imageFile.value = '';
});

addChart.addEventListener('click', ()=> {
  const el = makeWidget({type:'chart', x:160, y:160, w:500, h:300});
  select(el);
});

btnSave.addEventListener('click', async ()=> {
  const layout = serialize();
  const res = await fetch(`${API_BASE}/save_layout.php`, {
    method:'POST', headers:{'Content-Type': 'application/json'},
    body: JSON.stringify({ name:'default', layout })
  });
  const json = await res.json();
  if (!json.ok) { alert(json.error || 'Save failed'); return; }
  alert('Saved!');
});

btnLoad.addEventListener('click', ()=> loadLayout());

window.addEventListener('load', ()=> loadLayout());

function serialize() {
  const out = [];
  document.querySelectorAll('.widget').forEach(w => {
    const type = w.classList.contains('text') ? 'text' : w.classList.contains('image') ? 'image' : 'chart';
    const item = {
      type,
      x: parseInt(w.style.left), y: parseInt(w.style.top),
      w: parseInt(w.style.width), h: parseInt(w.style.height),
      z: parseInt(w.style.zIndex) || 1,
    };
    if (type==='text') {
      item.content = { html: w.querySelector('.body').innerHTML };
    } else if (type==='image') {
      item.content = { src: w.querySelector('img').getAttribute('src') };
    } else if (type==='chart') {
      item.content = { config: w._chartConfig || null };
    }
    out.push(item);
  });
  return out;
}

async function loadLayout() {
  // clear
  document.querySelectorAll('.widget').forEach(w => w.remove());
  Object.values(charts).forEach(c=> c.destroy());
  charts={};
  selected=null;
  inspector.innerHTML = '<div class="muted">No selection</div>';

  try {
    const res = await fetch(`${API_BASE}/load_layout.php?name=default`);
    const json = await res.json();
    const layout = json.layout || [];
    if (!layout.length) {
      // seed with one text + one chart
      makeWidget({type:'text', x:60, y:60, w:600, h:180});
      makeWidget({type:'chart', x:80, y:270, w:560, h:300});
      return;
    }
    layout.forEach(item => {
      const el = makeWidget(item);
      if (item.z) el.style.zIndex = item.z;
      if (item.type==='chart' && item.content && item.content.config) {
        // re-create chart instance
        const canvas = el.querySelector('canvas');
        if (charts[el.dataset.id]) { charts[el.dataset.id].destroy(); }
        const ctx = canvas.getContext('2d');
        const chart = new Chart(ctx, item.content.config);
        el._chartConfig = item.content.config;
        charts[el.dataset.id] = chart;
      }
    });
  } catch (e) {
    console.error(e);
  }
}
