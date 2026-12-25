# Every Snap

A single-player, text-based American football career. You create a player, start high school at fourteen, get recruited, play college and try to last in the pros, with a decision to make on every play at any of 12 positions. Between games you train, study, handle money and look after the people in your life. Built for screen readers from the start.

Every school, conference and team is made up, and all of them can be renamed. A names list from [Friday to Sunday](https://github.com/christopherabel3000-creator/Friday-to-Sunday) works here too.

## Playing it

There's nothing to install or build. Open `index.html` in a browser, or turn on GitHub Pages for the `main` branch and open the site.

## Saves

- Every choice is saved in the browser you're playing in, in one of five slots.
- To move a career to another device or another copy of the game, open Menu, then Save and load. Copy the career or save it as a file, then load it the same way in the other place.
- Copies don't follow each other. A career moved to a new place goes on from the moment it was copied.
- When the game runs as a Claude artifact, careers are also saved to the player's account there. That doesn't happen on the website.

## The code

Plain HTML, CSS and JavaScript, with no build step. The scripts share one global scope, so every top-level name has to be unique, and `index.html` lists them in the order they load.

- `util.js`, `data.js`, `attrs.js`, `rules.js`: helpers, word lists, skills, and each level's rules
- `world.js`, `season.js`, `squad.js`: the schools and teams, schedules and results, and lineups
- `match.js`, `play.js`, `mine.js`, `kicks.js`, `talk.js`, `box.js`: games, from the clock and the plays to your decisions, how it's told, and box scores
- `career.js`, `scenes.js`, `honors.js`, `money.js`, `life.js`, `recruit.js`, `college.js`, `pro.js`, `agenda.js`, `legacy.js`: everything around the games
- `events1.js`, `events2.js`, `events3.js`: off-field events
- `names.js`, `store.js`: renaming, and saving and loading
- `ui.js`, `screens.js`, `front.js`, `guide.js`: the pages, the title screen, saves, settings and How to play

## Tests

The tests run in Node with nothing to install, for example:

- `node tests/careers.js 1 QB`: plays a whole career as a quarterback
- `node tests/relink.js`: saves and loads in the middle of games
- `node tests/twopoint.js 60`: two-point tries
- `node tests/overtime.js 60 0`: college overtime
- `node tests/sideline.js 30`: you're told when you come off the field, and no pass interference without a pass
- `node tests/growth.js QB,RB,WR,TE,OT,IOL,DE,DT,LB,CB,S,K 40`: how fast the same work improves each position
- `node tests/balance.js 10`: careers at every position up to the third pro season, side by side (slow: about eight seconds a career)
