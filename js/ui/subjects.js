import { GOOD_ATTENDANCE, MIN_ATTENDANCE } from '../constants.js';
import { attendanceStats, showFullNames } from '../store.js';

// Podsumowanie pod paskiem: emotka + liczba w jednym rzędzie (pełna nazwa w podpowiedzi po najechaniu)
function statsHtml(stats) {
  return [
    ['📚', 'Wszystkie zajęcia', stats.total],
    ['✅', 'Obecność', stats.present],
    ['❌', 'Nieobecność', stats.absent],
    ['👀', 'Brak sprawdzenia', stats.noCheck],
    ['🚫', 'Brak zajęć (odwołane)', stats.cancelled],
  ]
    .map(([icon, label, value]) => `<span class="subject__stat" title="${label}" aria-label="${label}: ${value}">${icon} <b>${value}</b></span>`)
    .join('');
}

export function renderSubjects(container, state, handlers) {
  if (!state.subjects.length) {
    container.innerHTML = '<p class="empty">Brak przedmiotów. Dodaj swój pierwszy przedmiot poniżej.</p>';
    return;
  }

  container.innerHTML = '';
  state.subjects.forEach((subject) => {
    const stats = attendanceStats(subject.id);
    // Bez zaznaczonych zajęć nie ma jeszcze nieobecności, więc startujemy od maksymalnej obecności (100%)
    const percent = stats.percent ?? 100;
    let toneClass;
    if (percent >= GOOD_ATTENDANCE) toneClass = 'is-good';
    else if (percent >= MIN_ATTENDANCE) toneClass = 'is-mid';
    else toneClass = 'is-bad';

    const card = document.createElement('div');
    card.className = `subject ${toneClass}`;
    card.style.setProperty('--color', subject.color);

    // Procent, pasek i krótkie podsumowanie liczby zajęć.
    // Nazwa wstawiana jest jako zwykły tekst (textContent), a nie HTML.
    card.innerHTML = `
      <div class="subject__head">
        <strong></strong>
        <div>
          <span class="subject__percent">${percent}%</span>
          <button class="subject__remove" aria-label="Usuń">🗑</button>
        </div>
      </div>
      <div class="progress"><div class="progress__bar" style="width: ${percent}%"></div></div>
      <div class="subject__meta">${statsHtml(stats)}</div>
    `;

    const nameEl = card.querySelector('strong');
    nameEl.textContent = subject.name;
    // W trybie skróconym kliknięcie rozwija pojedynczą nazwę; w trybie pełnym nie jest potrzebne.
    if (!showFullNames(state)) {
      nameEl.title = 'Kliknij, aby zwinąć lub rozwinąć nazwę';
      nameEl.onclick = () => card.classList.toggle('subject--expanded');
    }
    card.querySelector('.subject__remove').onclick = () => handlers.onRemove(subject.id);
    container.appendChild(card);
  });
}