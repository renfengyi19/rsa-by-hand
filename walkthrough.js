/**
 * Steps that appear one at a time. A step shows a formula first, and its working only when the
 * visitor asks for it. Other steps ask the visitor for a number and check it.
 *
 * Each step is a function, so that it can use what came out of the steps before it. It returns
 * { title, why } and one of these:
 * - { question, answer }: the HTML to show before and after the click
 * - { ask: { label, check, suggest } }: check(number) returns { ok, working }, and suggest() a number
 *   that is fine
 *
 * onDone runs after the last step, and onUndo when a number is changed after it was accepted.
 */
export function walkthrough(list, steps, { onDone, onUndo = () => {} }) {
  list.replaceChildren();
  if (steps.length) show(0);

  function show(index) {
    const { title, why, question, answer, ask } = steps[index]();
    const item = document.createElement('li');
    item.className = 'step';
    item.innerHTML = `<h3>${title}</h3><p>${why}</p>`;
    list.append(item);

    const next = () => {
      if (index + 1 === steps.length) onDone();
      else show(index + 1);
      // The button that was pressed may be gone, so move on to what has just appeared.
      if (item.nextElementSibling) focus(item.nextElementSibling);
    };
    if (ask) addQuestion(item, ask, next, onUndo);
    else addReveal(item, question, answer, next);
  }
}

function addReveal(item, question, answer, next) {
  const working = document.createElement('div');
  working.className = 'working';
  working.innerHTML = question;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'primary';
  button.textContent = 'Work it out';
  button.addEventListener('click', () => {
    working.innerHTML = answer;
    button.remove();
    next();
  });
  item.append(working, button);
}

function addQuestion(item, { label, check, suggest }, next, onUndo) {
  const form = document.createElement('form');
  form.noValidate = true;
  form.className = 'row';
  form.innerHTML = `
    <label>${label} <input type="number" inputmode="numeric" autocomplete="off" /></label>
    <button class="primary">Check it</button>
    <button type="button">Suggest one</button>`;
  const working = document.createElement('div');
  working.className = 'working';
  working.setAttribute('role', 'status');
  item.append(form, working);

  const input = form.querySelector('input');
  const undo = () => {
    working.replaceChildren();
    if (!item.nextElementSibling && !item.classList.contains('accepted')) return;
    while (item.nextElementSibling) item.nextElementSibling.remove();
    item.classList.remove('accepted');
    onUndo();
  };
  input.addEventListener('input', undo);
  form.querySelector('[type=button]').addEventListener('click', () => {
    input.value = suggest();
    undo();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    undo();
    const { ok, working: html } = check(input.valueAsNumber);
    working.innerHTML = html;
    if (!ok) return;
    item.classList.add('accepted');
    next();
  });
}

/** Moves the keyboard focus without moving the page, so that the answer stays in view. */
export function focus(element) {
  element.tabIndex = -1;
  element.focus({ preventScroll: true });
}
