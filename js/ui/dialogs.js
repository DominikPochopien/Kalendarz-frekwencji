import {
  MAX_REPEATS, MAX_SUBJECT_NAME_LENGTH, REPEAT, REPEAT_OPTIONS,
  STATUS, STATUS_OPTIONS, STATUS_SHORT_LABELS, SUBJECT_COLORS,
} from '../constants.js';
import { $, escapeHtml, fromDateKey } from '../utils.js';

const overlay = $('#overlay');
const modal = $('#modal');
const settingsModal = $('#settings-modal');

// Funkcja odświeżająca otwarty panel dnia (null, gdy panel nie jest otwarty)
let refreshActive = null;

overlay.addEventListener('click', (e) => e.target === overlay && closeDialog());

export function closeDialog() {
  refreshActive = null;
  overlay.classList.remove('open');
}

export const refreshOpenDialog = () => refreshActive?.();

function show(html) {
  refreshActive = null;
  settingsModal.hidden = true;
  modal.hidden = false;
  modal.innerHTML = html;
  overlay.classList.add('open');
}

export function openAddClassDialog({ date, subjects, onSave, onCancel }) {
  const options = subjects.map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('');
  const repeatButtons = REPEAT_OPTIONS.map(
    ({ value, label }) => `<button type="button" class="btn" data-repeat="${value}">${label}</button>`,
  ).join('');
  show(`
    <h3>Nowe zajęcia</h3>
    <label class="field">Przedmiot<select id="f-subject">${options}</select></label>
    <label class="field">Data<input type="date" id="f-date" value="${date}"></label>
    <div class="field">Powtarzanie</div>
    <div class="repeat-options" id="f-repeat-options">${repeatButtons}</div>
    <label class="field" id="f-count-field" hidden>Ile razy powtórzyć (nie licząc pierwszych zajęć)
      <input type="number" id="f-count" min="1" max="${MAX_REPEATS}" value="1">
    </label>
    <div class="row modal__actions">
      <button class="btn btn--cancel" id="f-cancel">Anuluj</button>
      <button class="btn btn--save" id="f-save">Zapisz</button>
    </div>`);

  // Wybrany przycisk powtarzania wygląda jak "Zapisz" (wypełniony kolorem).
  let repeat = REPEAT.NONE;
  const countField = $('#f-count-field', modal);
  const paintRepeat = () => {
    modal.querySelectorAll('[data-repeat]').forEach((b) => b.classList.toggle('btn--primary', b.dataset.repeat === repeat));
    countField.hidden = repeat === REPEAT.NONE;
  };

  $('#f-repeat-options', modal).addEventListener('click', (e) => {
    const button = e.target.closest('[data-repeat]');
    if (!button) return;
    repeat = button.dataset.repeat;
    paintRepeat();
  });
  $('#f-cancel', modal).onclick = () => {
    closeDialog();
    onCancel?.();
  };
  $('#f-save', modal).onclick = () => {
    const day = $('#f-date', modal).value;
    if (!day) return;
    const count = Math.min(MAX_REPEATS, Math.max(1, Number($('#f-count', modal).value) || 1));
    const data = {
      subjectId: $('#f-subject', modal).value,
      date: day,
      repeat,
      repeatCount: repeat === REPEAT.NONE ? 0 : count,
    };
    closeDialog();
    onSave(data);
  };

  paintRepeat();
}

function dayItemHtml({ cls, subject }) {
  const buttons = STATUS_OPTIONS.map(
    ({ status }) => `<button class="btn btn--small ${cls.status === status ? 'btn--active' : ''}" data-action="status" data-status="${status}">${STATUS_SHORT_LABELS[status]}</button>`,
  ).join('');
  return `
    <div class="day-item" data-id="${cls.id}" style="--color:${subject.color}">
      <div class="day-item__head">
        <div class="day-item__info">
          <div class="day-item__name">${escapeHtml(subject.name)}</div>
        </div>
        <button class="btn btn--small btn--ghost" data-action="delete" aria-label="Usuń zajęcia" title="Usuń zajęcia">🗑</button>
      </div>
      <div class="day-item__status">${buttons}</div>
    </div>`;
}

// Panel dnia: lista zajęć z wybranego dnia, a pod każdym przyciski frekwencji.
// Ponowne kliknięcie aktywnego statusu cofa go do "zaplanowane".
export function openDayDialog({ date, getItems, onStatus, onDelete, onAdd }) {
  const day = fromDateKey(date);
  const weekday = day.toLocaleDateString('pl-PL', { weekday: 'long' });
  const fullDate = day.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
  show(`
    <div class="day-panel__header">
      <span class="day-panel__number">${day.getDate()}</span>
      <span class="day-panel__weekday">${weekday}</span>
    </div>
    <div class="modal__subtitle">${fullDate}</div>
    <div id="day-list" class="day-list"></div>
    <div class="row">
      <button class="btn" id="d-close">Zamknij</button>
      <button class="btn btn--primary" id="d-add">+ Dodaj zajęcia</button>
    </div>`);

  const list = $('#day-list', modal);
  const renderList = () => {
    const items = getItems();
    list.innerHTML = items.length ? items.map(dayItemHtml).join('') : '<p class="empty">Brak zajęć tego dnia.</p>';
  };

  list.addEventListener('click', (e) => {
    const button = e.target.closest('[data-action]');
    if (!button) return;
    const id = button.closest('.day-item').dataset.id;
    if (button.dataset.action === 'delete') return onDelete(id);

    const current = getItems().find(({ cls }) => cls.id === id)?.cls.status;
    onStatus(id, current === button.dataset.status ? STATUS.PLANNED : button.dataset.status);
  });
  $('#d-close', modal).onclick = closeDialog;
  $('#d-add', modal).onclick = () => {
    closeDialog();
    onAdd();
  };

  renderList();
  refreshActive = renderList;
}

export function openStatusDialog({ cls, subject, onStatus, onDelete }) {
  const buttons = STATUS_OPTIONS.map(
    ({ status, label }) => `<button class="btn ${cls.status === status ? 'btn--active' : ''}" data-status="${status}">${label}</button>`,
  ).join('');
  show(`
    <h3>${escapeHtml(subject.name)}</h3>
    <div class="modal__subtitle">${cls.date}</div>
    <div class="status-list" id="status-list">${buttons}</div>
    <div class="row">
      <button class="btn" id="s-reset">Cofnij do „zaplanowane"</button>
      <button class="btn btn--danger" id="s-delete">Usuń</button>
      <button class="btn" id="s-close">Zamknij</button>
    </div>`);

  $('#status-list', modal).addEventListener('click', (e) => {
    const { status } = e.target.dataset;
    if (!status) return;
    onStatus(status);
    closeDialog();
  });
  $('#s-reset', modal).onclick = () => { onStatus(STATUS.PLANNED); closeDialog(); };
  $('#s-delete', modal).onclick = () => { onDelete(); closeDialog(); };
  $('#s-close', modal).onclick = closeDialog;
}

export function openSubjectDialog({ defaultColor, onSave }) {
  let color = defaultColor;
  const swatches = SUBJECT_COLORS.map((c) => `<button type="button" class="swatch" data-color="${c}" style="background:${c}"></button>`).join('');
  show(`
    <h3>Nowy przedmiot</h3>
    <label class="field">Nazwa
      <input id="n-name" maxlength="${MAX_SUBJECT_NAME_LENGTH}" placeholder="np. Matematyka" autofocus>
    </label>
    <div class="field-hint"><span id="n-counter">0</span>/${MAX_SUBJECT_NAME_LENGTH}</div>
    <label class="field">Kolor</label>
    <div class="row" id="swatches">${swatches}</div>
    <div class="row">
      <button class="btn" id="n-cancel">Zamknij</button>
      <button class="btn" id="n-save-next">Dodaj kolejny</button>
      <button class="btn btn--primary" id="n-save">Dodaj</button>
    </div>`);

  const nameInput = $('#n-name', modal);
  const counter = $('#n-counter', modal);
  const readName = () => nameInput.value.trim();
  const nextColor = () => SUBJECT_COLORS[(SUBJECT_COLORS.indexOf(color) + 1) % SUBJECT_COLORS.length];
  const paint = () =>
    modal.querySelectorAll('.swatch').forEach((b) => b.classList.toggle('swatch--active', b.dataset.color === color));

  const saveAndClose = () => {
    if (!readName()) return;
    onSave(readName(), color);
    closeDialog();
  };
  const saveAndContinue = () => {
    if (!readName()) return;
    onSave(readName(), color);
    color = nextColor();
    paint();
    nameInput.value = '';
    counter.textContent = '0';
    nameInput.focus();
  };

  paint();
  nameInput.addEventListener('input', () => (counter.textContent = nameInput.value.length));
  nameInput.addEventListener('keydown', (e) => e.key === 'Enter' && saveAndClose());
  $('#swatches', modal).addEventListener('click', (e) => {
    if (e.target.dataset.color) { color = e.target.dataset.color; paint(); }
  });
  $('#n-cancel', modal).onclick = closeDialog;
  $('#n-save-next', modal).onclick = saveAndContinue;
  $('#n-save', modal).onclick = saveAndClose;
}
