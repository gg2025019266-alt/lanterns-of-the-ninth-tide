import { SUITS, buildDeck, cardById } from './cards.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
let seed = Number(params.get('seed') || 7) >>> 0;
function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const MAX_HP = 40;
let S;

function newGame() {
  seed = (Date.now() % 2147483647) >>> 0;
  S = {
    screen: 'title', round: 1, energy: 3, maxEnergy: 3,
    player: { hp: MAX_HP, shield: 0, thorns: 0 },
    foe: { hp: 46, maxHp: 46, shield: 0, burn: 0 },
    deck: shuffle(buildDeck()), hand: [], discard: [], foeHand: 4,
    intent: null, chainSuit: null, chain: 0, lanterns: 0, score: 0,
    log: 'The Keeper of the Ninth Tide bars the harbour mouth.',
    played: null, foePlayed: null, busy: false, sound: true, help: false,
    stats: { dealt: 0, healed: 0, cards: 0 },
  };
  rollIntent();
}

function rollIntent() {
  const r = rand();
  if (S.foe.hp < 16 && r < 0.35) S.intent = { kind: 'heal', amount: 7, label: 'Mending tide · heals 7' };
  else if (r < 0.62) S.intent = { kind: 'attack', amount: 6 + Math.floor(rand() * 5) + Math.floor(S.round / 3), label: '' };
  else if (r < 0.82) S.intent = { kind: 'shield', amount: 8, label: 'Reef shell · gains 8 shield' };
  else S.intent = { kind: 'attack', amount: 4, hits: 2, label: 'Twin breakers · 4 × 2 damage' };
  if (S.intent.kind === 'attack' && !S.intent.hits) S.intent.label = `Breaking wave · ${S.intent.amount} damage`;
}

function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (!S.deck.length) { S.deck = shuffle(S.discard); S.discard = []; }
    if (S.deck.length && S.hand.length < 8) S.hand.push(S.deck.pop());
  }
}

function startBattle() {
  S.screen = 'play';
  drawCards(5);
  S.log = 'Light all nine lanterns — or bring the Keeper down. Chain same-suit cards for +2.';
  render();
}

function damageFoe(amount, source) {
  let left = amount;
  const blocked = Math.min(S.foe.shield, left);
  S.foe.shield -= blocked; left -= blocked;
  S.foe.hp = Math.max(0, S.foe.hp - left);
  S.stats.dealt += left;
  S.score += left * 10;
  floatText(left > 0 ? `-${left}` : 'blocked', 'foe');
  if (S.foe.hp <= 0) endGame(true);
  return left;
}

function damagePlayer(amount) {
  let left = amount;
  const blocked = Math.min(S.player.shield, left);
  S.player.shield -= blocked; left -= blocked;
  S.player.hp = Math.max(0, S.player.hp - left);
  floatText(left > 0 ? `-${left}` : 'blocked', 'player');
  if (S.player.hp <= 0) endGame(false);
  return left;
}

function playCard(index) {
  if (S.busy || S.screen !== 'play') return;
  const card = S.hand[index];
  if (!card || card.cost > S.energy) { shake(index); return; }
  S.hand.splice(index, 1);
  S.energy -= card.cost;
  S.discard.push(card);
  S.played = card; S.foePlayed = null;
  S.stats.cards++;

  const chained = S.chainSuit === card.suit;
  S.chain = chained ? S.chain + 1 : 1;
  S.chainSuit = card.suit;
  if (chained) { S.lanterns = Math.min(9, S.lanterns + 1); S.score += 50; }

  const bonus = chained && card.damage ? 2 : 0;
  const parts = [];
  if (card.damage) parts.push(`${damageFoe(card.damage + bonus)} damage${bonus ? ' (chain +2)' : ''}`);
  if (S.screen !== 'play') { render(); return; }
  if (card.burn) { S.foe.burn += card.burn; parts.push(`burn ${card.burn}`); }
  if (card.shield) { S.player.shield += card.shield; parts.push(`+${card.shield} shield`); }
  if (card.heal) {
    const healed = Math.min(MAX_HP - S.player.hp, card.heal);
    S.player.hp += healed; S.stats.healed += healed; parts.push(`heal ${healed}`);
  }
  if (card.thorns) { S.player.thorns += card.thorns; parts.push(`+${card.thorns} thorns`); }
  if (card.energy) { S.energy += card.energy; parts.push(`+${card.energy} energy`); }
  if (card.draw) { drawCards(card.draw); parts.push(`draw ${card.draw}`); }
  S.log = `${card.name}: ${parts.join(' · ') || 'the lanterns flicker'}.${chained ? ' Suit chain — a lantern lights!' : ''}`;
  tone(card.suit);
  if (S.lanterns >= 9) { endGame(true, 'lanterns'); }
  render();
}

function endTurn() {
  if (S.busy || S.screen !== 'play') return;
  S.busy = true;
  S.chainSuit = null; S.chain = 0;
  render();
  setTimeout(() => {
    if (S.foe.burn > 0) {
      S.log = `Burn sears the Keeper for ${S.foe.burn}.`;
      damageFoe(S.foe.burn);
      S.foe.burn = Math.max(0, S.foe.burn - 1);
      render();
      if (S.screen !== 'play') { S.busy = false; return; }
    }
    setTimeout(foeTurn, SHOT ? 0 : 650);
  }, SHOT ? 0 : 450);
}

function foeTurn() {
  const intent = S.intent;
  S.foePlayed = { name: intent.label.split(' · ')[0], suit: intent.kind === 'heal' ? 'star' : intent.kind === 'shield' ? 'thorn' : 'tide' };
  S.played = null;
  if (intent.kind === 'attack') {
    const hits = intent.hits || 1;
    for (let i = 0; i < hits; i++) {
      damagePlayer(intent.amount);
      if (S.player.thorns > 0 && S.foe.hp > 0) damageFoe(S.player.thorns);
      if (S.screen !== 'play') break;
    }
    S.log = `The Keeper plays ${S.foePlayed.name}.`;
  } else if (intent.kind === 'shield') {
    S.foe.shield += intent.amount;
    S.log = 'The Keeper raises a reef shell.';
  } else {
    S.foe.hp = Math.min(S.foe.maxHp, S.foe.hp + intent.amount);
    S.log = 'A mending tide closes the Keeper’s wounds.';
  }
  if (S.screen !== 'play') { S.busy = false; render(); return; }
  S.round++;
  S.energy = S.maxEnergy;
  S.player.shield = Math.floor(S.player.shield / 2);
  drawCards(2);
  rollIntent();
  S.busy = false;
  render();
}

function endGame(won, how) {
  S.screen = won ? 'win' : 'loss';
  S.winHow = how;
  if (won) S.score += 500 + S.player.hp * 10;
  tone(won ? 'star' : 'ember');
}

function shake(index) {
  const el = document.querySelectorAll('.card')[index];
  if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
}

function floatText(text, who) {
  requestAnimationFrame(() => {
    const host = document.querySelector(who === 'foe' ? '.foe-zone' : '.player-zone');
    if (!host) return;
    const el = document.createElement('div');
    el.className = 'float-text';
    el.textContent = text;
    host.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  });
}

let audioCtx = null;
function tone(suit) {
  if (!S.sound || SHOT) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { ember: 392, tide: 523, thorn: 440, star: 659 };
    const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
    o.type = 'sine'; o.frequency.value = notes[suit] || 440;
    g.gain.setValueAtTime(0.08, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + 0.36);
  } catch (e) { /* sound is optional */ }
}

function suitIcon(suit, size = 54) {
  const s = SUITS[suit];
  const stroke = suit === 'thorn' ? `fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linecap="round"` : `fill="${s.color}"`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${s.glyph}" ${stroke}/></svg>`;
}

function cardHtml(card, index) {
  const s = SUITS[card.suit];
  const afford = card.cost <= S.energy && S.screen === 'play';
  return `<button class="card ${afford ? '' : 'dim'}" data-play="${index}" style="--suit:${s.color};--deep:${s.deep}" aria-label="${card.name}, cost ${card.cost}. ${card.text}">
    <span class="cost">${card.cost}</span>
    <span class="card-name">${card.name}</span>
    <span class="card-art">${suitIcon(card.suit)}</span>
    <span class="card-suit">${s.name}</span>
    <span class="card-text">${card.text}</span>
    <span class="card-key">${index + 1}</span>
  </button>`;
}

function backHtml(cls = '') {
  return `<div class="card-back ${cls}"><span class="back-moon"></span><span class="back-wave">≋</span></div>`;
}

function hpBar(hp, max, cls) {
  const pct = Math.max(0, Math.round((hp / max) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${max}</span></div>`;
}

function lanternsHtml() {
  return `<div class="lanterns" title="Lanterns lit">${Array.from({ length: 9 }, (_, i) =>
    `<span class="lantern ${i < S.lanterns ? 'lit' : ''}"></span>`).join('')}<b>${S.lanterns}/9 lanterns</b></div>`;
}

function tableHtml() {
  const intent = S.intent;
  return `
  <header class="topbar">
    <div class="brand">🏮 Lanterns of the Ninth Tide</div>
    <div class="top-stats"><span>Round ${S.round}</span><span>Score ${S.score}</span>${lanternsHtml()}</div>
    <div class="top-btns">
      <button data-act="help">How to play</button>
      <button data-act="sound">${S.sound ? 'Sound on' : 'Sound off'}</button>
      <button data-act="restart">Restart</button>
    </div>
  </header>

  <section class="foe-zone">
    <div class="combatant">
      <div class="portrait foe-portrait"><span class="keeper-hood"></span><span class="keeper-eyes"></span></div>
      <div class="combatant-info">
        <h2>The Keeper of the Ninth Tide</h2>
        ${hpBar(S.foe.hp, S.foe.maxHp, 'foe')}
        <div class="chips">
          ${S.foe.shield ? `<span class="chip shield">🛡 ${S.foe.shield} shield</span>` : ''}
          ${S.foe.burn ? `<span class="chip burn">🔥 burn ${S.foe.burn}</span>` : ''}
          <span class="chip intent">Next: ${intent.label}</span>
        </div>
      </div>
    </div>
    <div class="foe-hand" aria-label="Opponent hand">${Array.from({ length: S.foeHand }, (_, i) => backHtml(`tilt-${i}`)).join('')}</div>
  </section>

  <section class="centre">
    <div class="played-slot">
      ${S.played ? `<div class="mini-card" style="--suit:${SUITS[S.played.suit].color}">${suitIcon(S.played.suit, 34)}<b>${S.played.name}</b><small>you played</small></div>` : ''}
      ${S.foePlayed ? `<div class="mini-card foe-mini" style="--suit:${SUITS[S.foePlayed.suit].color}">${suitIcon(S.foePlayed.suit, 34)}<b>${S.foePlayed.name}</b><small>Keeper played</small></div>` : ''}
      ${!S.played && !S.foePlayed ? '<div class="tide-ring">≋</div>' : ''}
    </div>
    <p class="log">${S.log}</p>
    <div class="chain">${S.chain > 1 ? `Suit chain ×${S.chain}` : 'Chain same-suit cards: +2 damage, +1 lantern'}</div>
  </section>

  <section class="player-zone">
    <div class="player-side">
      <div class="combatant">
        <div class="portrait player-portrait">🧭</div>
        <div class="combatant-info">
          <h2>You, the Lantern-Bearer</h2>
          ${hpBar(S.player.hp, MAX_HP, 'player')}
          <div class="chips">
            ${S.player.shield ? `<span class="chip shield">🛡 ${S.player.shield} shield</span>` : ''}
            ${S.player.thorns ? `<span class="chip thorn">🌿 ${S.player.thorns} thorns</span>` : ''}
          </div>
        </div>
      </div>
      <div class="piles">
        <div class="pile">${backHtml('small')}<span>Deck ${S.deck.length}</span></div>
        <div class="pile"><div class="discard-pile">✦</div><span>Discard ${S.discard.length}</span></div>
      </div>
      <div class="energy" aria-label="Energy ${S.energy} of ${S.maxEnergy}">
        ${Array.from({ length: Math.max(S.maxEnergy, S.energy) }, (_, i) => `<span class="orb ${i < S.energy ? 'full' : ''}"></span>`).join('')}
        <b>${S.energy} energy</b>
      </div>
      <button class="end-turn" data-act="end" ${S.busy ? 'disabled' : ''}>End turn ⏎</button>
    </div>
    <div class="hand">${S.hand.map(cardHtml).join('') || '<p class="empty-hand">No cards — end your turn.</p>'}</div>
  </section>
  ${S.help ? helpHtml() : ''}`;
}

function helpHtml() {
  return `<div class="overlay"><div class="panel">
    <h1>How to play</h1>
    <ul>
      <li>Click a card (or press 1–8) to play it. Cards cost energy; you refill to 3 each round and draw 2.</li>
      <li><b>Win</b> by dropping the Keeper to 0 HP — or by lighting all <b>9 lanterns</b>.</li>
      <li>Playing two cards of the same suit in a row is a <b>chain</b>: +2 damage and one lantern lights.</li>
      <li>The Keeper’s next move is always shown. Shield halves overnight; burn ticks each round.</li>
      <li>Press <b>Enter</b> or End turn when you are done.</li>
    </ul>
    <button class="big-btn" data-act="help">Back to the table</button>
  </div></div>`;
}

function titleHtml() {
  const hero = ['ninth-flame', 'tidal-wall', 'starfall'].map((id) => ({ ...cardById(id), uid: id }));
  const saved = S.energy; S.energy = 9;
  const cards = hero.map((c, i) => cardHtml(c, i)).join('');
  S.energy = saved;
  return `<div class="title-screen">
    <div class="title-moon"></div>
    <p class="kicker">A CARD DUEL ON A DROWNING HARBOUR</p>
    <h1>Lanterns of<br>the Ninth Tide</h1>
    <p class="tagline">Chain Ember, Tide, Thorn and Star. Light nine lanterns,<br>or bring the Keeper down before the water takes you.</p>
    <div class="hero-cards">${cards}</div>
    <button class="big-btn" data-act="start">▶ &nbsp;Begin the duel</button>
    <button class="ghost-btn" data-act="help">How to play</button>
    <p class="controls">Mouse or keys 1–8 to play · Enter to end turn · Fully offline</p>
  </div>${S.help ? helpHtml() : ''}`;
}

function endHtml() {
  const won = S.screen === 'win';
  return `<div class="end-screen ${won ? 'won' : 'lost'}">
    <div class="end-lanterns">${Array.from({ length: 9 }, (_, i) => `<span class="lantern big ${won || i < S.lanterns ? 'lit' : ''}"></span>`).join('')}</div>
    <h1>${won ? (S.winHow === 'lanterns' ? 'All Nine Lanterns Lit!' : 'The Harbour Breathes Again') : 'The Tide Takes the Light'}</h1>
    <p>${won ? 'The Keeper bows and steps aside. Nine flames hold back the ninth tide — tonight, the harbour is yours.'
             : 'Your last lantern gutters out. The Keeper keeps the harbour mouth… this time.'}</p>
    <div class="end-stats">
      <div><b>${S.score}</b><span>score</span></div>
      <div><b>${S.round}</b><span>rounds</span></div>
      <div><b>${S.stats.dealt}</b><span>damage dealt</span></div>
      <div><b>${S.stats.cards}</b><span>cards played</span></div>
      <div><b>${S.lanterns}/9</b><span>lanterns</span></div>
    </div>
    <button class="big-btn" data-act="restart">↻ &nbsp;Play again</button>
  </div>`;
}

function render() {
  app.innerHTML = `<div class="scene screen-${S.screen}">
    <div class="stars"></div><div class="sea"></div>
    ${S.screen === 'title' ? titleHtml() : S.screen === 'play' ? tableHtml() : tableHtml() + endHtml()}
  </div>`;
  app.querySelectorAll('[data-play]').forEach((el) => {
    el.addEventListener('click', () => { if (S.screen === 'play') playCard(Number(el.dataset.play)); });
  });
  app.querySelectorAll('[data-act]').forEach((el) => {
    el.addEventListener('click', () => {
      const act = el.dataset.act;
      if (act === 'start') startBattle();
      if (act === 'end') endTurn();
      if (act === 'help') { S.help = !S.help; render(); }
      if (act === 'sound') { S.sound = !S.sound; render(); }
      if (act === 'restart') { const sound = S.sound; newGame(); S.sound = sound; startBattle(); }
    });
  });
}

document.addEventListener('keydown', (e) => {
  if (S.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) startBattle();
  else if (S.screen === 'play') {
    if (e.key === 'Enter') endTurn();
    const n = Number(e.key);
    if (n >= 1 && n <= 8) playCard(n - 1);
  } else if (e.key === 'Enter') { newGame(); startBattle(); }
});

// Deterministic staged states for the entry screenshots (?shot=title|play|win|loss&seed=1).
function stageShot(kind) {
  newGame();
  if (kind === 'title') { render(); return; }
  S.screen = 'play';
  S.round = 4; S.energy = 2; S.lanterns = 5; S.score = 640; S.chain = 2; S.chainSuit = 'ember';
  S.player = { hp: 27, shield: 7, thorns: 3 };
  S.foe = { hp: 29, maxHp: 46, shield: 4, burn: 3 };
  S.hand = ['flare-lance', 'moonwell', 'briar-guard', 'starfall', 'comet-dart'].map((id, i) => ({ ...cardById(id), uid: `${id}-shot-${i}` }));
  S.deck = buildDeck().slice(0, 14);
  S.discard = buildDeck().slice(14, 20);
  S.played = { ...cardById('pyre-bloom'), uid: 'shot-played' };
  S.intent = { kind: 'attack', amount: 8, label: 'Breaking wave · 8 damage' };
  S.log = 'Pyre Bloom: 8 damage (chain +2) · burn 3. Suit chain — a lantern lights!';
  S.stats = { dealt: 24, healed: 5, cards: 11 };
  if (kind === 'win') { S.screen = 'win'; S.lanterns = 9; S.score = 1480; S.foe.hp = 6; }
  if (kind === 'loss') { S.screen = 'loss'; S.player.hp = 0; S.lanterns = 4; S.score = 520; }
  render();
}

if (SHOT) stageShot(SHOT);
else { newGame(); render(); }
