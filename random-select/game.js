'use strict';

const $ = selector => document.querySelector(selector);
const svgNS = 'http://www.w3.org/2000/svg';
const maxOptions = 24;
const colors = ['#ff8981', '#ffdf60', '#78e1bc', '#80d1fa', '#c4a3f9', '#ffb46a',
  '#f8a6d0', '#99e2f1', '#c1e684', '#ff9872', '#a4b5ff', '#f9cf8b'];
const starter = ['火锅', '汉堡', '寿司', '拉面', '披萨', '炸鸡'];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const wheel = $('#wheel');
const rotor = $('#rotor');
const trails = $('#trails');
const glints = $('#glints');
const list = $('#options');
const titleInput = $('#topic-input');
const lines = $('#lines');
const result = $('#result');
const storageKey = 'zhuanzhuanle-v1';

// Some browsers turn off storage for file: URLs. The game still works in memory.
function readState() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    return {};
  }
}

const saved = readState();
let topic = saved.topic || '今天吃什么？';
let options = saved.options || starter.map((name, i) => ({ name, color: colors[i] }));
let records = saved.records || [];
let soundOn = saved.soundOn ?? true;
let busy = false;
let winner;
let rotation = 0;
let labels = [];

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ topic, options, records, soundOn }));
  } catch { /* Storage is optional. */ }
}

function activeOptions() {
  return options.filter(option => option.name.trim());
}

function randomIndex(length) {
  const limit = Math.floor(2 ** 32 / length) * length;
  const value = new Uint32Array(1);
  do { crypto.getRandomValues(value); } while (value[0] >= limit);
  return value[0] % length;
}

function svgElement(tag, attrs, parent) {
  const element = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
  parent.append(element);
  return element;
}

function drawLights() {
  for (let i = 0; i < 24; i++) {
    const light = svgElement('circle', {
      class: 'lamp', cx: 0, cy: -275.5, r: 8.4, transform: `rotate(${15 * i})`
    }, $('#lights'));
    light.style.setProperty('--delay', `-${(i % 4) * .1375}s`);
  }
}

// Use the same upright text orientation for the large wedges, including mid-spin.
function setRotation(angle) {
  rotation = angle % 360;
  rotor.setAttribute('transform', `rotate(${rotation})`);
  for (const { element, offset } of labels) {
    const direction = (rotation + offset + 360) % 360;
    const tilt = labels.length <= 8 ? -direction : (direction > 180 ? -90 : 90);
    element.setAttribute('transform', `rotate(${tilt})`);
  }
}

const measure = document.createElement('canvas').getContext('2d');
const fontFamily = getComputedStyle(document.body).fontFamily;
const graphemes = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('zh', { granularity: 'grapheme' }) : null;

function writeLabel(element, name, y, width, size, wrap) {
  measure.font = `900 ${size}px ${fontFamily}`;
  const natural = measure.measureText(name).width;
  const minSize = Math.min(17, size);
  const fontSize = Math.min(size, Math.max(minSize, Math.floor(width * size / natural)));
  const max = width * size / fontSize;
  let parts = [name];
  if (natural > max) {
    const letters = graphemes ? Array.from(graphemes.segment(name), x => x.segment) : Array.from(name);
    const take = ellipsis => {
      let part = '';
      while (letters.length && measure.measureText(part + letters[0] + ellipsis).width <= max) {
        part += letters.shift();
      }
      return part + ellipsis;
    };
    if (wrap) {
      const first = take('');
      const rest = letters.join('');
      parts = [first, measure.measureText(rest).width <= max ? rest : take('…')];
    } else {
      parts = [take('…')];
    }
  }
  parts.forEach((line, i) => {
    const baseline = y + fontSize * (.36 + (i - (parts.length - 1) / 2) * 1.2);
    const text = svgElement('text', { class: 'label', y: baseline, 'font-size': fontSize }, element);
    text.textContent = line;
  });
}

function drawWheel() {
  rotor.replaceChildren();
  labels = [];
  const items = activeOptions();
  $('#count').textContent = items.length;
  $('#mix').disabled = items.length < 2;
  $('#clear').disabled = items.length === 0;
  const n = items.length;
  if (n <= 1) {
    svgElement('circle', { r: 259, fill: items[0]?.color || '#ffefaf' }, rotor);
    writeLabel(rotor, n ? '再添加一个选项' : '请添加至少两个选项', 146, 245, 21, false);
    if (!n) return;
  }
  const step = 360 / n;
  const x = 259 * Math.sin(Math.PI / n);
  const y = -259 * Math.cos(Math.PI / n);
  items.forEach(({ name, color }, i) => {
    const offset = step * i;
    const slice = svgElement('g', { transform: `rotate(${offset})` }, rotor);
    if (n > 1) {
      svgElement('path', {
        d: `M0 0 L${-x} ${y} A259 259 0 0 1 ${x} ${y} Z`,
        fill: color, stroke: 'currentColor', 'stroke-width': n > 12 ? 2.5 : 3.5
      }, slice);
    }
    const anchor = svgElement('g', { transform: 'translate(0 -170)' }, slice);
    const element = svgElement('g', {}, anchor);
    labels.push({ element, offset });
    const caption = name.trim();
    const art = n <= 8 && sticker(caption);
    if (art) {
      const scale = n <= 6 ? .94 : .81;
      const image = svgElement('g', {
        transform: `translate(${-40 * scale} ${-40 * scale - 18}) scale(${scale})`
      }, element);
      image.innerHTML = art;
    }
    const font = n <= 8 ? (art ? 26 : 30) : Math.min(24, Math.floor(400 / n));
    const width = n <= 5 ? 133 : n <= 8 ? 114 : 153;
    writeLabel(element, caption, art ? 34 : 0, width, font, n <= 8 && !art);
  });
  setRotation(0);
}

function iconButton(button, icon, label) {
  button.querySelector('use').setAttribute('href', '#' + icon);
  button.setAttribute('aria-label', label);
  button.title = label;
}

let toastTimer;
function message(text, undo) {
  clearTimeout(toastTimer);
  $('.toast span').textContent = text;
  $('#undo').hidden = !undo;
  $('#undo').onclick = undo || null;
  $('.toast').hidden = false;
  toastTimer = setTimeout(() => { $('.toast').hidden = true; }, undo ? 5500 : 2500);
}

function editTopic() {
  $('#topic').hidden = true;
  titleInput.hidden = false;
  titleInput.value = topic;
  titleInput.select();
  iconButton($('#rename'), 'check', '保存标题');
}

function finishTopic(cancel = false) {
  if (titleInput.hidden) return;
  if (!cancel && titleInput.value.trim()) topic = titleInput.value.trim();
  titleInput.hidden = true;
  $('#topic').textContent = topic;
  $('#topic').hidden = false;
  iconButton($('#rename'), 'edit', '编辑标题');
  save();
}

$('#rename').onclick = () => titleInput.hidden ? editTopic() : finishTopic();
$('#rename').onmousedown = e => e.preventDefault();
titleInput.onblur = () => finishTopic();
titleInput.onkeydown = e => {
  if (!e.isComposing && ['Escape', 'Enter'].includes(e.key)) finishTopic(e.key === 'Escape');
};

function update() {
  $('.toast').hidden = true;
  drawWheel();
  save();
}

function renderOptions() {
  list.replaceChildren();
  options.forEach((option, i) => {
    const row = $('#row').content.firstElementChild.cloneNode(true);
    const input = row.querySelector('input');
    const remove = row.querySelector('.remove');
    row.style.setProperty('--color', option.color);
    input.value = option.name;
    input.setAttribute('aria-label', `选项 ${i + 1}`);
    remove.setAttribute('aria-label', `移除选项 ${i + 1}`);
    input.oninput = () => {
      option.name = input.value;
      update();
    };
    input.onkeydown = e => {
      if (e.key !== 'Enter' || e.isComposing) return;
      if (i + 1 < options.length) focusOption(i + 1);
      else if (input.value.trim()) addOption();
    };
    remove.onclick = () => removeOption(option);
    setupGrip(row, i);
    list.append(row);
  });
  update();
}

function focusOption(index, target = 'input') {
  const element = list.children[index].querySelector(target);
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: 'nearest' });
  if (target === 'input') element.select();
}

function addOption() {
  const blank = options.findIndex(o => !o.name.trim());
  if (blank !== -1) return focusOption(blank);
  if (options.length >= maxOptions) return message(`最多可添加 ${maxOptions} 个选项`);
  const unused = colors.find(c => options.every(o => o.color !== c));
  let i = options.length;
  while ([options[0].color, options.at(-1).color].includes(colors[i % colors.length])) i++;
  const color = unused || colors[i % colors.length];
  options.push({ name: '', color });
  renderOptions();
  focusOption(options.length - 1);
}

function changeWithUndo(next, text) {
  const previous = options;
  options = next;
  renderOptions();
  message(text, () => {
    options = previous;
    renderOptions();
  });
}

function removeOption(option) {
  const remaining = options.filter(o => o !== option);
  changeWithUndo(remaining.length ? remaining : [{ name: '', color: colors[0] }], '已移除选项');
}

$('#add').onclick = addOption;
$('#clear').onclick = () => {
  const blanks = colors.slice(0, 2).map(color => ({ name: '', color }));
  changeWithUndo(blanks, '已清空选项');
};

$('#mix').onclick = () => {
  const previous = [...options];
  for (let i = options.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [options[i], options[j]] = [options[j], options[i]];
  }
  if (options.every((item, i) => item === previous[i])) options.push(options.shift());
  renderOptions();
  if (reducedMotion.matches) return;
  [...list.children].forEach((row, i) => {
    const offset = (previous.indexOf(options[i]) - i) * (list.children[1].offsetTop - list.children[0].offsetTop);
    row.animate([{ transform: `translateY(${offset}px)` }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
  });
};

function reorder(from, to) {
  if (to < 0 || to >= options.length || from === to) return;
  options.splice(to, 0, ...options.splice(from, 1));
  renderOptions();
  focusOption(to, '.grip');
}

let dragging = false;
function setupGrip(row, index) {
  const grip = row.querySelector('.grip');
  grip.onkeydown = e => {
    if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      reorder(index, index + (e.key === 'ArrowUp' ? -1 : 1));
    }
  };
  grip.onpointerdown = e => {
    if (dragging || e.button !== 0 || options.length < 2) return;
    dragging = true;
    const bounds = list.getBoundingClientRect();
    const startScroll = list.scrollTop;
    const step = list.children[1].offsetTop - list.children[0].offsetTop;
    let target = index;
    let y = e.clientY;
    let frame;
    grip.setPointerCapture(e.pointerId);
    row.classList.add('dragged');
    function move() {
      if (y < bounds.top + 18) list.scrollTop -= 6;
      if (y > bounds.bottom - 18) list.scrollTop += 6;
      const delta = y - e.clientY + list.scrollTop - startScroll;
      target = Math.max(0, Math.min(options.length - 1, index + Math.round(delta / step)));
      [...list.children].forEach((other, i) => {
        let distance = 0;
        if (i > index && i <= target) distance = -step;
        if (i < index && i >= target) distance = step;
        other.style.transform = `translateY(${i === index ? delta : distance}px)`;
      });
      frame = requestAnimationFrame(move);
    }
    move();
    grip.onpointermove = event => { y = event.clientY; };
    grip.onpointercancel = () => { target = index; };
    grip.onlostpointercapture = () => {
      dragging = false;
      cancelAnimationFrame(frame);
      row.classList.remove('dragged');
      for (const child of list.children) child.style.transform = '';
      reorder(index, target);
    };
  };
}

function readLines() {
  return lines.value.split(/[\n,，、]+/).map(name => name.trim()).filter(Boolean);
}

function countLines() {
  const names = readLines();
  const invalid = names.length < 2 || names.length > maxOptions || names.some(name => name.length > 40);
  $('#apply').disabled = invalid;
  $('#bulk-count').classList.toggle('invalid', invalid);
  $('#bulk-count').textContent = invalid
    ? '请输入 2 到 24 个选项，每项最多 40 个字符'
    : `${names.length} / ${maxOptions} 个选项`;
}

$('#bulk').onclick = () => {
  lines.value = activeOptions().map(o => o.name).join('\n');
  countLines();
  $('#bulk-dialog').showModal();
  lines.select();
};
lines.oninput = countLines;
$('#apply').onclick = () => {
  const next = readLines().map((name, i) => ({ name, color: colors[i % colors.length] }));
  $('#bulk-dialog').close();
  changeWithUndo(next, '已更新选项');
};

// Short, locally synthesised mechanical clicks. No audio file or network required.
let audio;
function prepareSound() {
  if (!soundOn || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  } catch { audio = null; }
}

function playSound(win = false) {
  if (!soundOn || !audio || audio.state !== 'running') return;
  const time = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const duration = win ? .34 : .032;
  osc.type = win ? 'sine' : 'triangle';
  osc.frequency.value = win ? 480 : 980;
  osc.frequency.exponentialRampToValueAtTime(win ? 1380 : 270, time + duration * .7);
  gain.gain.value = 0;
  gain.gain.linearRampToValueAtTime(win ? .09 : .065, time + .003);
  gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(time);
  osc.stop(time + duration);
}

function updateSoundButton() {
  iconButton($('#audio'), soundOn ? 'sound' : 'silent', soundOn ? '关闭音效' : '开启音效');
}
$('#audio').onclick = () => {
  soundOn = !soundOn;
  updateSoundButton();
  prepareSound();
  playSound();
  save();
};

$('#fullscreen').hidden = !document.fullscreenEnabled;
$('#fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { message('当前浏览器无法切换全屏'); }
};
document.onfullscreenchange = () => {
  const full = document.fullscreenElement;
  iconButton($('#fullscreen'), full ? 'shrink' : 'expand', full ? '退出全屏' : '进入全屏');
};

let confirmErase = false;
function showHistory() {
  const historyList = $('#records');
  historyList.replaceChildren();
  $('#erase').hidden = !records.length;
  confirmErase = false;
  $('#erase span').textContent = '清空记录';
  if (!records.length) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = '还没有记录，去转一转吧！';
    historyList.append(empty);
  }
  for (const item of records) {
    const row = document.createElement('li');
    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.style.setProperty('--color', item.color);
    const name = document.createElement('strong');
    name.textContent = item.name;
    const time = document.createElement('time');
    const date = new Date(item.time);
    time.dateTime = date.toISOString();
    time.textContent = date.toLocaleString('zh-CN', {
      month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false
    });
    const title = document.createElement('small');
    title.textContent = item.topic;
    row.append(dot, name, time, title);
    historyList.append(row);
  }
  if (!$('#history-dialog').open) $('#history-dialog').showModal();
}

$('#open-history').onclick = showHistory;
$('#erase').onclick = () => {
  if (!confirmErase) {
    confirmErase = true;
    $('#erase span').textContent = '确认清空？';
    return;
  }
  records = [];
  save();
  showHistory();
};

for (const modal of document.querySelectorAll('dialog')) {
  modal.querySelector('.dismiss').onclick = () => modal.close();
  modal.onclick = event => {
    if (event.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
  };
}

function burst() {
  const canvas = $('#confetti');
  const ctx = canvas.getContext('2d');
  const w = canvas.width = innerWidth;
  const h = canvas.height = innerHeight;
  const particles = Array.from({ length: 125 }, (_, i) => ({
    x: w / 2 + (i % 2 ? 1 : -1) * Math.min(w * .33, 165),
    vx: (Math.random() - .5) * Math.min(1070, w * 1.7),
    vy: -h * (.44 + Math.random() * 1.13),
    speed: Math.random() * 13 + 4,
    color: colors[i % colors.length]
  }));
  const start = performance.now();
  function animate(now) {
    const t = (now - start) / 1000;
    ctx.clearRect(0, 0, w, h);
    if (!result.open || t > 2.6) return;
    for (const p of particles) {
      const x = p.x + p.vx * (1 - Math.exp(-1.45 * t)) / 1.45;
      const y = h * .58 + p.vy * t + .91 * h * t * t;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * p.speed);
      ctx.fillStyle = p.color;
      ctx.fillRect(-5, -4, 11, 9 * Math.cos(t * p.speed * .8));
      ctx.restore();
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}

function lockWheel(value) {
  busy = value;
  wheel.disabled = value;
  $('#open-history').disabled = value;
  for (const control of document.querySelectorAll('.panel button, .panel input')) {
    control.disabled = value;
  }
  $('#spin span').textContent = value ? '旋转中…' : '开始旋转';
  $('#spin use').setAttribute('href', value ? '#again' : '#play');
  document.body.classList.toggle('spinning', value);
}

function finishSpin() {
  lockWheel(false);
  document.body.classList.remove('celebrating');
  const name = winner.name.trim();
  $('#winner').textContent = name;
  $('#winner').classList.toggle('long', name.length > 7);
  $('#winner').style.setProperty('--color', winner.color);
  $('#prize-icon').innerHTML = sticker(name) || sticker('star');
  $('#exclude').hidden = activeOptions().length <= 2;
  records.unshift({ name, topic, color: winner.color, time: Date.now() });
  records.length = Math.min(50, records.length);
  save();
  result.showModal();
  playSound(true);
  if (!reducedMotion.matches) burst();
}

// A quadratic acceleration ramp joins a cubic ease-out at the same angular speed.
function travel(t) {
  const ramp = .14;
  const tail = 1 - ramp;
  const distance = t < ramp ? t * t / (2 * ramp)
    : ramp / 2 + tail / 3 * (1 - ((1 - t) / tail) ** 3);
  return distance / (ramp / 2 + tail / 3);
}

function spin() {
  if (busy || dragging || $('dialog[open]')) return;
  const items = activeOptions();
  if (items.length < 2) {
    if (options.every(o => o.name.trim())) addOption();
    else focusOption(options.findIndex(o => !o.name.trim()));
    message('请输入至少两个选项');
    return;
  }
  $('.toast').hidden = true;
  rotor.querySelector('.chosen')?.classList.remove('chosen');
  prepareSound();
  lockWheel(true);
  const bounds = wheel.getBoundingClientRect();
  if (bounds.top < 0 || bounds.bottom > innerHeight) {
    wheel.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'center' });
  }

  // Draw the winner once. Extra turns, braking and the small landing offset are cosmetic.
  const index = randomIndex(items.length);
  winner = items[index];
  const step = 360 / items.length;
  const start = rotation;
  const target = -index * step + (Math.random() - .5) * .54 * step;
  const distance = (6 + randomIndex(2)) * 360 + ((target - start) % 360 + 360) % 360;
  const duration = 4300 + Math.random() * 450;
  const begin = performance.now();
  const needle = $('#needle');
  let previousTick = Math.floor(start / step + .5);
  let lastSound = -Infinity;
  let flick;

  function frame(now) {
    const progress = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, (now - begin) / duration));
    const angle = start + distance * travel(progress);
    setRotation(angle);
    const speed = progress < .14 ? progress / .14 : ((1 - progress) / .86) ** 2;
    trails.setAttribute('opacity', Math.min(1, speed * 2));
    trails.setAttribute('transform', `rotate(${angle * .64})`);
    glints.setAttribute('opacity', speed * .72);
    glints.setAttribute('transform', `rotate(${angle * 1.4})`);
    const tick = Math.floor(angle / step + .5);
    if (progress < 1 && previousTick !== tick && now - lastSound > 46) {
      lastSound = now;
      previousTick = tick;
      playSound();
      flick?.cancel();
      flick = needle.animate([
        { transform: 'rotate(-17deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(0)' }
      ], { duration: 125, easing: 'ease-out' });
    }
    if (progress < 1) return requestAnimationFrame(frame);
    document.body.classList.remove('spinning');
    document.body.classList.add('celebrating');
    rotor.children[index].querySelector('path').classList.add('chosen');
    setTimeout(finishSpin, reducedMotion.matches ? 30 : 410);
  }
  requestAnimationFrame(frame);
}

wheel.onclick = spin;
$('#spin').onclick = spin;
$('#repeat').onclick = () => { result.close(); spin(); };
$('#exclude').onclick = () => { result.close(); removeOption(winner); };
document.addEventListener('keydown', event => {
  if (event.code !== 'Space' || event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
      $('dialog[open]') || event.target.closest('input, textarea, button')) return;
  event.preventDefault();
  if (!event.repeat) spin();
});

$('#topic').textContent = topic;
drawLights();
updateSoundButton();
renderOptions();
