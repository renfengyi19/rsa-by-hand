/** Small helpers for building the page. Everything passed in is a number or text written here. */

export const $ = (id) => document.getElementById(id);

/** One numbered step: what happens, why, and the working. */
export function step(title, why, working) {
  return `<li class="step"><h3>${title}</h3><p>${why}</p>${working}</li>`;
}

export const sum = (html) => `<p class="sum">${html}</p>`;

export function table(caption, headings, rows) {
  const head = headings.map((heading) => `<th scope="col">${heading}</th>`).join('');
  const body = rows
    .map(({ cells, off }) => {
      const tds = cells.map((cell) => `<td>${cell}</td>`).join('');
      return `<tr${off ? ' class="off"' : ''}>${tds}</tr>`;
    })
    .join('');
  return `<div class="scroll" tabindex="0" role="region" aria-label="${caption}"><table>
    <thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/** Fills a row with buttons of which one is chosen at a time. Returns a function to choose one. */
export function choices(container, values, onChoose) {
  const buttons = values.map((value) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice';
    button.textContent = value;
    button.ariaPressed = 'false';
    button.addEventListener('click', () => onChoose(value));
    return button;
  });
  container.replaceChildren(...buttons);
  return (chosen) =>
    buttons.forEach((button, i) => (button.ariaPressed = String(values[i] === chosen)));
}

export function random(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/** Shows either a section's work or the note saying what to do first. */
export function unlock(section, open) {
  section.querySelector('.locked').hidden = open;
  section.querySelector('.work').hidden = !open;
}

export function goTo(section) {
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  section.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
}
