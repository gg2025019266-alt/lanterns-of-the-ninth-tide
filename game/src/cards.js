// Card pool for Lanterns of the Ninth Tide.
// Suits: ember (damage), tide (draw / energy), thorn (shield / retaliation), star (heal / burn cleanse).
export const SUITS = {
  ember: { name: 'Ember', color: '#ff7a45', deep: '#8f2d12', glyph: 'M12 2c1 5-4 6-4 10a4.5 4.5 0 0 0 9 0c0-2-1-3-2-5 3 1 5 4 5 7a8 8 0 1 1-16 0C4 8 10 6 12 2z' },
  tide: { name: 'Tide', color: '#39c2d7', deep: '#0d5a73', glyph: 'M2 15c3-3 6-3 9 0s6 3 9 0v4c-3 3-6 3-9 0S5 22 2 19zM2 8c3-3 6-3 9 0s6 3 9 0v4c-3 3-6 3-9 0S5 15 2 12z' },
  thorn: { name: 'Thorn', color: '#7ed957', deep: '#2e6b1e', glyph: 'M12 22V9M12 9C12 5 9 3 5 3c0 4 2 7 7 6zm0 4c0-4 3-6 7-6 0 4-2 7-7 6z' },
  star: { name: 'Star', color: '#ffd166', deep: '#9a6a12', glyph: 'M12 2l2.6 6.2L21 9l-4.8 4.2L17.6 20 12 16.6 6.4 20l1.4-6.8L3 9l6.4-.8z' },
};

// cost, damage, shield, heal, draw, energy, burn (damage at start of foe turn), thorns
export const CARDS = [
  { id: 'cinder-spark', name: 'Cinder Spark', suit: 'ember', cost: 1, damage: 5, text: 'Deal 5 damage.' },
  { id: 'flare-lance', name: 'Flare Lance', suit: 'ember', cost: 2, damage: 9, text: 'Deal 9 damage.' },
  { id: 'pyre-bloom', name: 'Pyre Bloom', suit: 'ember', cost: 2, damage: 6, burn: 3, text: 'Deal 6 damage. Burn 3.' },
  { id: 'ninth-flame', name: 'The Ninth Flame', suit: 'ember', cost: 3, damage: 15, text: 'Deal 15 damage.' },
  { id: 'undertow', name: 'Undertow', suit: 'tide', cost: 1, damage: 3, draw: 1, text: 'Deal 3 damage. Draw 1.' },
  { id: 'moonwell', name: 'Moonwell', suit: 'tide', cost: 1, draw: 2, text: 'Draw 2 cards.' },
  { id: 'second-wind', name: 'Second Wind', suit: 'tide', cost: 0, energy: 1, text: 'Gain 1 energy.' },
  { id: 'tidal-wall', name: 'Tidal Wall', suit: 'tide', cost: 2, shield: 10, draw: 1, text: 'Gain 10 shield. Draw 1.' },
  { id: 'briar-guard', name: 'Briar Guard', suit: 'thorn', cost: 1, shield: 7, text: 'Gain 7 shield.' },
  { id: 'thornmail', name: 'Thornmail Reef', suit: 'thorn', cost: 2, shield: 6, thorns: 3, text: 'Gain 6 shield and 3 thorns.' },
  { id: 'root-snare', name: 'Root Snare', suit: 'thorn', cost: 2, damage: 4, shield: 6, text: 'Deal 4 damage. Gain 6 shield.' },
  { id: 'verdant-rite', name: 'Verdant Rite', suit: 'thorn', cost: 2, heal: 6, shield: 4, text: 'Heal 6. Gain 4 shield.' },
  { id: 'lantern-song', name: 'Lantern Song', suit: 'star', cost: 1, heal: 5, text: 'Heal 5.' },
  { id: 'starfall', name: 'Starfall', suit: 'star', cost: 2, damage: 8, heal: 3, text: 'Deal 8 damage. Heal 3.' },
  { id: 'dawn-keeper', name: "Dawn Keeper's Oath", suit: 'star', cost: 3, heal: 10, shield: 8, text: 'Heal 10. Gain 8 shield.' },
  { id: 'comet-dart', name: 'Comet Dart', suit: 'star', cost: 1, damage: 4, energy: 1, text: 'Deal 4 damage. Gain 1 energy.' },
];

const COPIES = {
  'cinder-spark': 3, 'flare-lance': 2, 'pyre-bloom': 2, 'ninth-flame': 1,
  'undertow': 3, 'moonwell': 2, 'second-wind': 2, 'tidal-wall': 1,
  'briar-guard': 3, 'thornmail': 1, 'root-snare': 2, 'verdant-rite': 1,
  'lantern-song': 2, 'starfall': 2, 'dawn-keeper': 1, 'comet-dart': 2,
};

export function buildDeck() {
  const deck = [];
  for (const card of CARDS) {
    for (let i = 0; i < (COPIES[card.id] || 1); i++) deck.push({ ...card, uid: `${card.id}-${i}` });
  }
  return deck;
}

export function cardById(id) {
  return CARDS.find((c) => c.id === id);
}
