// Letterfall Chain — keyboard and mouse input.
// Typing a letter picks the first unpicked tray tile with that letter;
// clicking a tile toggles it. Enter submits, Backspace unpicks the last
// letter, R refreshes the tray. All game rules live in chain.js / main.js.
export function pickLetter(state, letter) {
  const index = state.tray.letters.findIndex((tile, i) => tile === letter && !state.picked.includes(i));
  if (index === -1) return false;
  state.picked.push(index);
  return true;
}

export function toggleTile(state, index) {
  const at = state.picked.indexOf(index);
  if (at !== -1) state.picked.splice(at, 1);
  else state.picked.push(index);
}

export function currentWord(state) {
  return state.picked.map((i) => state.tray.letters[i]).join('');
}

/** Wire clicks and keys on the page; `actions` are the game's verbs. */
export function bindInput(root, state, actions) {
  root.addEventListener('click', (event) => {
    const tile = event.target.closest('[data-tile]');
    if (tile) {
      toggleTile(state, Number(tile.dataset.tile));
      actions.render();
      return;
    }
    const id = event.target.id;
    if (id === 'start-button') actions.start();
    else if (id === 'again-button') actions.start();
    else if (id === 'submit-button') actions.submit();
    else if (id === 'clear-button') actions.clear();
    else if (id === 'hint-button') actions.hint();
    else if (id === 'refresh-button') actions.refresh();
  });
  root.ownerDocument.addEventListener('keydown', (event) => {
    if (state.screen !== 'play') {
      if ((event.key === 'Enter' || event.key === ' ') && state.screen !== 'play') actions.start();
      return;
    }
    if (event.key === 'Enter') {
      actions.submit();
    } else if (event.key === 'Backspace') {
      state.picked.pop();
      actions.render();
    } else if (event.key.toLowerCase() === 'r') {
      actions.refresh();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      if (pickLetter(state, event.key.toLowerCase())) actions.render();
    }
  });
}
