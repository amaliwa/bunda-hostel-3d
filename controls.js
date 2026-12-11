export function mountViewerControls(container, {setView, setSunlight, resetScene, setExplore}) {
  const $ = id => document.getElementById(id);
  const iconPaths = {
    building:'M3 21h18M5 21V7h8v14m0-11h6v11M8 10h2m-2 4h2m-2 4h2m6-5h1m-1 4h1',
    drag:'M3 6h18M6 3 3 6l3 3m12-6 3 3-3 3M9 16v-4a1.5 1.5 0 0 1 3 0v2h4a2 2 0 0 1 2 2v2a4 4 0 0 1-4 4h-2a4 4 0 0 1-3-1.5l-2-2.6A1.4 1.4 0 0 1 9 16Z',
    pinch:'M8 8 3 3m0 4V3h4m9 13 5 5m-4 0h4v-4M11 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm8 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    thumbstick:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-5 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    keyboard:'M3 6h18v12H3zM6 10h1m3 0h1m3 0h1m3 0h1M6 14h1m3 0h8',
    scroll:'M8 7a4 4 0 0 1 8 0v10a4 4 0 0 1-8 0zM12 7v4',
    ground:'M4 4h16v15H4zM4 11h16M2 22h20M8 15h8',
    first:'M4 4h16v15H4zM4 11h16M2 22h20M8 7.5h8',
    site:'m3 6 11-3 7 5-4 12-13-2zM9 14v-4l3-2 3 2v4z',
    settings:'M3 6h18M3 12h18M3 18h18M8 3v6m8 0v6m-7 0v6',
    extension:'M12 4H4v16h16v-8M17 3v8m-4-4h8',
    pause:'M9 5v14M15 5v14',
    play:'m8 5 11 7-11 7z',
    chevron:'m6 15 6-6 6 6',
    reset:'M3 4v5h5M3 9a9 9 0 1 1 1 9',
    walls:'M3 5h18v14H3zM3 12h18M9 5v7m6 0v7',
    roof:'m2 13 10-9 10 9M17 8V5h3v6',
    appliances:'M5 3h14v18H5zM5 10h14m-4-4v2m0 5v3',
    plumbing:'M6 3v5h7v7h6v6m-4-3h8M3 3h6',
    electrical:'m13 2-9 12h7l-1 8 10-12h-7z',
    sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[name]}"/></svg>`;
  const header = document.createElement('header');
  header.className = 'viewer-glass viewer-header';
  header.innerHTML = `<span class="viewer-brand">${icon('building')} Bunda Hostel</span><div class="viewer-header-actions"><button type="button" id="viewer-explore" aria-pressed="false">Explore</button><button type="button" id="dock-reset" aria-label="Reset view" title="Reset view">${icon('reset')}</button></div>`;
  const dockUI = document.createElement('section');
  dockUI.className = 'viewer-glass viewer-dock';
  dockUI.setAttribute('aria-label','Viewer controls');
  const tabNames = [['building','building','Building'],['systems','electrical','Systems'],['sunlight','sun','Sunlight']];
  const card = (name,title) => `<button type="button" data-layer="${name}" aria-pressed="false">${icon(name)}<span>${title}</span></button>`;
  const solarMonths = [['Dec',-23.44],['Mar',0],['Jun',23.44],['Sep',0]];
  const scopes = [['site','Whole Site'],['hostel','Hostel'],['gatehouse','Gatehouse'],['latrine','Pit Latrine'],['tank','Water Tank'],['fence','Fence']];
  const overviewViews = [
    ['ground','Ground floor','ground'],['first','First floor','first'],
    ['full','Full building','building'],['site','Whole site','site'],
  ];
  const floors = [['all','All Floors'],['foundation','Foundation'],['ground','Ground'],['first','First']];
  const pills = (items,key) => items.map(([value,label,glyph])=>`<button type="button" data-${key}="${value}" aria-pressed="false">${glyph?icon(glyph):''}<span>${label}</span></button>`).join('');
  dockUI.innerHTML = `
    <button type="button" class="viewer-grip" aria-expanded="true" aria-controls="viewer-content">${icon('settings')}<span>Hide controls</span>${icon('chevron')}</button>
    <div class="viewer-overview" role="group" aria-label="Main views">${pills(overviewViews,'view')}</div>
    <div class="viewer-extension-quick" id="viewer-extension-row">
      <button type="button" id="viewer-extension" aria-pressed="false">${icon('extension')} <span>Extension option</span></button>
    </div>
    <div id="viewer-content" class="viewer-dock-content">
      <div class="viewer-dock-inner">
      <div class="viewer-tabs" role="group" aria-label="Control category">
        ${tabNames.map(([id,glyph,title])=>`<button type="button" data-tab="${id}" aria-controls="viewer-${id}" aria-pressed="false">${icon(glyph)} ${title}</button>`).join('')}
      </div>
      <div id="viewer-building" data-pane="building">
        <div class="viewer-scope-carousel">
          <div class="viewer-strip viewer-scope-viewport" role="group" aria-label="Structure">
            <div class="viewer-scope-list">${pills(scopes,'scope')}</div>
          </div>
          <button type="button" class="viewer-scope-motion" aria-label="Pause structure carousel" hidden>${icon('pause')}</button>
        </div>
        <p id="viewer-extension-note" hidden>Concept · One extra bedroom per floor and a shifted stair</p>
        <div class="viewer-strip viewer-floors" role="group" aria-label="Hostel floor" hidden>${pills(floors,'floor')}</div>
        <div class="viewer-cards">${card('walls','Walls')}${card('roof','Roof')}${card('appliances','Furnishings')}</div>
      </div>
      <div id="viewer-systems" data-pane="systems" hidden>
        <div class="viewer-cards">${card('plumbing','Plumbing')}${card('electrical','Electrical')}</div>
        <p id="viewer-xray" hidden>X-ray active · Concept routes</p>
      </div>
      <div id="viewer-sunlight" data-pane="sunlight" hidden>
        <div class="viewer-seasons" role="group" aria-label="Solar period">${solarMonths.map(([month])=>`<button type="button" data-month="${month}" aria-pressed="false">${month}</button>`).join('')}</div>
        <div class="viewer-readout"><label for="viewer-time">Time of day</label><output id="viewer-clock" for="viewer-time"></output></div>
        <input id="viewer-time" type="range" min="6" max="18" step=".25" value="12">
        <p id="viewer-solar"></p>
      </div>
      </div>
    </div>`;
  container.append(header,dockUI);
  const scopeCarousel = mountScopeCarousel(dockUI,icon);


  const defaults = {walls:true,roof:false,appliances:false};
  const buildingLayers = new Map();
  const systems = {plumbing:false,electrical:false};
  let scope = 'hostel', floor = 'ground';
  let extension = false;
  let exploring = false;
  let month = 'Dec';

  function currentLayers() {
    const key = scope==='hostel'?`hostel:${floor}`:scope;
    if (!buildingLayers.has(key)) buildingLayers.set(key,{...defaults});
    return buildingLayers.get(key);
  }
  function syncLayers(focus=false, instant=false) {
    const layers = currentLayers();
    const {xray,enabled} = setView({scope,floor,layers:{...layers,...systems},focus,extension,instant});
    $('viewer-xray').hidden = !xray;
    const view = scope==='site'?'site':scope==='hostel'
      ? (floor==='all' && layers.roof?'full':floor)
      : null;
    dockUI.querySelectorAll('[data-view]').forEach(button=>{
      button.setAttribute('aria-pressed',String(button.dataset.view===view));
    });
    $('viewer-extension-row').hidden = scope!=='site' && scope!=='hostel';
    $('viewer-extension').setAttribute('aria-pressed',String(extension));
    $('viewer-extension-note').hidden = !extension || $('viewer-extension-row').hidden;
    dockUI.querySelector('.viewer-floors').hidden = scope!=='hostel';
    dockUI.querySelectorAll('[data-scope]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.scope===scope)));
    dockUI.querySelectorAll('[data-floor]').forEach(button=>{
      button.disabled = extension && button.dataset.floor==='foundation';
      button.setAttribute('aria-pressed',String(button.dataset.floor===floor));
      if (button.dataset.floor==='foundation') button.title = extension?'Foundation is available in the current layout':'';
    });
    dockUI.querySelectorAll('[data-layer]').forEach(button=>{
      const key = button.dataset.layer;
      button.disabled = !enabled.includes(key);
      button.setAttribute('aria-pressed',String(!button.disabled && Boolean({...layers,...systems}[key])));
    });
  }
  const timeScrubber = $('viewer-time');
  function syncSunlight() {
    const declination = solarMonths.find(([name])=>name===month)[1];
    const minutes = Math.round(Number(timeScrubber.value)*60);
    const time = `${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}`;
    $('viewer-clock').textContent = time;
    timeScrubber.setAttribute('aria-valuetext',time);
    $('viewer-solar').textContent = setSunlight(declination,timeScrubber.value);
    dockUI.querySelectorAll('[data-month]').forEach(button=>{
      button.setAttribute('aria-pressed',String(button.dataset.month===month));
    });
  }
  function selectTab(tab) {
    dockUI.querySelectorAll('[data-tab]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tab===tab)));
    dockUI.querySelectorAll('[data-pane]').forEach(panel=>{panel.hidden=panel.dataset.pane!==tab;});
    syncCarouselVisibility();
  }
  function syncCarouselVisibility() {
    scopeCarousel.setOpen(!dockUI.hidden && dockUI.dataset.collapsed!=='true' && !$('viewer-building').hidden);
  }
  const grip = dockUI.querySelector('.viewer-grip');
  const gripLabel = grip.querySelector('span');
  function collapseDock(collapsed) {
    dockUI.dataset.collapsed = String(collapsed);
    $('viewer-content').inert = collapsed;
    grip.setAttribute('aria-expanded',String(!collapsed));
    gripLabel.textContent = collapsed?'More controls':'Hide controls';
    syncCarouselVisibility();
  }
  let pressY = null;
  let swiped = false;
  grip.addEventListener('pointerdown',event=>{
    pressY = event.clientY;
    swiped = false;
    grip.setPointerCapture(event.pointerId);
  });
  grip.addEventListener('pointerup',event=>{
    if (pressY!==null && Math.abs(event.clientY-pressY)>25) {
      swiped = true;
      collapseDock(event.clientY>pressY);
    }
    pressY = null;
  });
  grip.addEventListener('pointercancel',()=>{pressY=null;swiped=false;});
  grip.onclick = event => {
    if (!swiped || event.detail===0) collapseDock(dockUI.dataset.collapsed!=='true');
    swiped = false;
  };
  dockUI.addEventListener('click',event=>{
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const {view} = button.dataset;
    if (view) {
      scope = view==='site'?'site':'hostel';
      floor = view==='site' || view==='full'?'all':view;
      if (view==='full') currentLayers().roof = true;
      collapseDock(true);
      syncLayers(true);
      return;
    }
    const {tab,layer,scope:nextScope,floor:nextFloor,month:solarMonth} = button.dataset;
    if (tab) selectTab(tab);
    if (nextScope && nextScope!==scope) {scope=nextScope;syncLayers(true);}
    if (nextFloor && nextFloor!==floor) {floor=nextFloor;syncLayers(true);}
    if (layer) {
      const state = layer in systems?systems:currentLayers();
      state[layer]=!state[layer];
      syncLayers();
    }
    if (solarMonth) {month=solarMonth;syncSunlight();}
    if (button.id==='viewer-extension') {
      extension = !extension;
      const wasFoundation = floor==='foundation';
      if (extension && wasFoundation) floor = 'all';
      syncLayers(wasFoundation);
    }
  });
  function toggleExplore() {
    exploring = !exploring;
    const button = $('viewer-explore');
    button.textContent = exploring?'Exit explore':'Explore';
    button.setAttribute('aria-pressed',String(exploring));
    $('dock-reset').hidden = dockUI.hidden = exploring;
    syncCarouselVisibility();
    setExplore(exploring,extension);
    if (exploring) showGestureGuide(container,icon,'explore');
    else syncLayers(true);
  }
  $('viewer-explore').onclick = toggleExplore;
  addEventListener('keydown',event=>{if (exploring && event.key==='Escape') toggleExplore();});
  timeScrubber.addEventListener('input',syncSunlight);
  $('dock-reset').onclick = () => {
    resetScene();
    scope = 'hostel';
    floor = 'ground';
    extension = false;
    buildingLayers.clear();
    Object.assign(systems,{plumbing:false,electrical:false});
    month = 'Dec';
    timeScrubber.value = 12;
    syncLayers(true,true);
    syncSunlight();
    selectTab('building');
    collapseDock(true);
  };
  collapseDock(true);
  syncLayers(true,true);
  syncSunlight();
  selectTab('building');
  return { collapse:()=>collapseDock(true), showGestureGuide:()=>showGestureGuide(container,icon) };
}


function mountScopeCarousel(dock,icon) {
  const carousel = dock.querySelector('.viewer-scope-carousel');
  const strip = carousel.querySelector('.viewer-scope-viewport');
  const original = strip.firstElementChild;
  const duplicate = original.cloneNode(true);
  duplicate.setAttribute('aria-hidden','true');
  for (const button of duplicate.querySelectorAll('button')) button.tabIndex = -1;
  duplicate.hidden = true;
  strip.append(duplicate);
  const motionButton = carousel.querySelector('.viewer-scope-motion');
  const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)');
  let frame = 0, previousTime = 0, repeatWidth = 0, offset = null;
  let open = false, paused = false, hovered = false, focused = false, heldPointer = null, resumeAfter = 0;

  function delayMotion() {
    offset = null;
    resumeAfter = performance.now()+3000;
  }
  strip.addEventListener('pointerenter',event=>{hovered = event.pointerType==='mouse';});
  strip.addEventListener('pointerleave',()=>{hovered = false;});
  strip.addEventListener('focusin',()=>{focused = true;});
  strip.addEventListener('focusout',event=>{focused = strip.contains(event.relatedTarget);});
  strip.addEventListener('pointerdown',event=>{heldPointer = event.pointerId;delayMotion();});
  for (const type of ['pointerup','pointercancel']) {
    addEventListener(type,event=>{
      if (heldPointer!==event.pointerId) return;
      heldPointer = null;
      delayMotion();
    });
  }
  strip.addEventListener('wheel',delayMotion,{passive:true});

  motionButton.onclick = ()=>{
    paused = !paused;
    const label = paused?'Play structure carousel':'Pause structure carousel';
    motionButton.setAttribute('aria-label',label);
    motionButton.title = label;
    motionButton.innerHTML = icon(paused?'play':'pause');
    if (!paused) resumeAfter = 0;
  };
  motionButton.title = 'Pause structure carousel';

  function tick(time) {
    const elapsed = previousTime?Math.min(time-previousTime,50):0;
    previousTime = time;
    if (!paused && !hovered && !focused && heldPointer===null && time>=resumeAfter) {
      offset = ((offset ?? strip.scrollLeft)+elapsed*.025)%repeatWidth;
      strip.scrollLeft = offset;
    } else offset = null;
    frame = requestAnimationFrame(tick);
  }

  function refresh() {
    const shouldLoop = open && !reducedMotion.matches && original.offsetWidth+4>carousel.clientWidth;
    duplicate.hidden = motionButton.hidden = !shouldLoop;
    if (!shouldLoop) {
      cancelAnimationFrame(frame);
      frame = previousTime = 0;
      offset = null;
      return;
    }
    repeatWidth = duplicate.offsetLeft-original.offsetLeft;
    if (!frame && repeatWidth>0) frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(refresh).observe(carousel);
  reducedMotion.addEventListener('change',refresh);
  return {
    setOpen(visible) {
      if (open===visible) return;
      open = visible;
      if (!open) hovered = focused = false;
      else resumeAfter = performance.now()+650;
      refresh();
    },
  };
}

function showGestureGuide(container,icon,mode='orbit') {
  const storageKey = `bunda-controls-guide:${mode}`;
  try {
    if (sessionStorage.getItem(storageKey)) return;
    sessionStorage.setItem(storageKey,'1');
  } catch {
    // The guide can still run when session storage is unavailable.
  }

  const guide = document.createElement('div');
  guide.className = 'viewer-glass viewer-gesture-guide';
  guide.setAttribute('role','note');
  const touch = matchMedia('(pointer:coarse)').matches;
  const animatePinch = touch && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const pinch = animatePinch
    ? '<img class="viewer-pinch-animation" src="./assets/pinch-out.webp" width="64" height="64" alt="" decoding="async">'
    : icon('pinch');
  const cues = mode==='explore'
    ? [[icon(touch?'thumbstick':'keyboard'),touch?'Thumbstick to move':'WASD or arrows to move'],[icon('drag'),'Drag to look']]
    : [[icon('drag'),'Drag to rotate'],[touch?pinch:icon('scroll'),touch?'Pinch to zoom':'Scroll to zoom']];
  guide.innerHTML = cues.map(([glyph,text])=>`<div class="viewer-gesture-cue"><div>${glyph}</div><span>${text}</span></div>`).join('');
  container.append(guide);

  const listeners = new AbortController();
  const timer = setTimeout(dismiss,4000);
  function dismiss() {
    clearTimeout(timer);
    listeners.abort();
    guide.classList.add('is-dismissing');
    setTimeout(()=>guide.remove(),200);
  }
  for (const event of ['pointerdown','wheel','keydown']) {
    document.addEventListener(event,dismiss,{capture:true,passive:true,signal:listeners.signal});
  }
}
