# Lanterns of the Ninth Tide

An original card duel built for make.fun's "Make the best card game" bounty.
You are the Lantern-Bearer; across the table sits the Keeper of the Ninth Tide.

## How to play

- Click a card (or press 1–8) to play it. Cards cost energy; you refill to 3
  energy each round and draw 2 cards.
- Win by dropping the Keeper to 0 HP, or by lighting all 9 lanterns.
- Playing two cards of the same suit (Ember, Tide, Thorn, Star) in a row is a
  chain: +2 damage and one lantern lights.
- The Keeper's next move is always shown as an intent chip. Shield halves
  overnight; burn ticks at the start of the Keeper's turn.
- Press Enter or "End turn" when you are done.

## Run it

Static files, no build step, no network requests. Serve `game/` with any
static HTTP server, or from this directory:

```sh
node serve.ts        # then open http://localhost:8080
```

`main.ts` (Node 22) packages `game/` and `screenshots/` into `/output` and
writes the judge's `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game in its staged states
(`?shot=title|play|win|loss&seed=1`, listed in `shots.json`).

## License

MIT — see `LICENSE`. The game, its names, art direction and code are original;
`vendor/makefun-game.ts` is the make.fun kit library, copied unchanged.

## make.fun

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/gg2025019266-alt/lanterns-of-the-ninth-tide/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/gg2025019266-alt/lanterns-of-the-ninth-tide/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
