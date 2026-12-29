# Rules for coding agents

Edit the files in `src/`, then run `node build.mjs`. Never edit `index.html` by hand: the build overwrites it.

## Before you call a change done

Do all of this for every change, without being asked. Before you change anything, run `node test/play.mjs` once and copy
`test/pictures` to a folder outside the repo.

1. **Build and test.** Run `node build.mjs && node test/play.mjs`. Every check must pass. On a machine without a graphics
   chip, add `--no-gpu`: it is slow and checks fewer pictures, so tell the user.
2. **Look.** Open the new pictures in `test/pictures` and compare them with your copy. Passing checks don't show that it
   looks good.
3. **Fresh review.** Give the diff and both sets of pictures to a new agent that has not seen your conversation. In
   Claude Code, use the `reviewer` agent in `.claude/agents`. If you can't start another agent, tell the user that the
   review is missing.
4. **Fix and repeat.** Fix what the review found and start again at step 1.

Then tell the user what changed, what you tested, and what you could not test. Never loosen a check to make it pass.

## The look

- A real city at night. Only 2027 is bright green, `#8FF03C` on screen, and the dot in the small logo. Follow the user if
  they want another look.
- Words are carved gold that burns in and burns away. They stay between 230 and 1440 pixels from the top. Instagram covers the rest.
- One unbroken shot: no cuts, and the camera never jumps.
- No strobing: never more than three big changes in brightness within a second.

## How it works

- Every picture depends only on its time, so any moment can be drawn alone. Keep it that way: no state from the picture
  before.
- The bird, sparks and fireworks are drawn 8 times per picture for motion blur, at times slightly before `t`. A path that has no value just
  before a moment starts makes the bird vanish for one picture.
- The build gives every file in `src/` a plain name, so import with `from'./name.js'` and add new files to `build.mjs`.
- The soundtrack hits when the last ember hits the river (3.7 s), on the dive (6.5 s), when the camera passes the bird (9.7 s) and on the
  burst (11.3 s). If you move one of these, change `src/score.py` too.

## Before a commit

- No names, email addresses, keys, tokens or paths from your computer, in files or in the message.
- A code comment says something the code can't. Leave out the rest.
