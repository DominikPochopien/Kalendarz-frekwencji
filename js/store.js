import { subjectsApi, classesApi, profileApi } from './api.js';
import { DEFAULT_VISIBLE_DAYS, NAME_DISPLAY, REPEAT, STATUS } from './constants.js';
import { addDays, addMonths, fromDateKey, toDateKey, toMonthKey } from './utils.js';

const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);

// Sposób wyświetlania nazw przedmiotów - zapamiętywany na tym urządzeniu (localStorage).
const NAME_DISPLAY_KEY = 'nameDisplay';
function readNameDisplay() {
  try {
    return localStorage.getItem(NAME_DISPLAY_KEY) === NAME_DISPLAY.FULL ? NAME_DISPLAY.FULL : NAME_DISPLAY.SHORT;
  } catch {
    return NAME_DISPLAY.SHORT;
  }
}

const state = {
  subjects: [],
  classes: [],
  month: startOfMonth(new Date()),
  visibleDays: [...DEFAULT_VISIBLE_DAYS], // ustawienie dla wszystkich miesięcy (0 = niedziela)
  monthOverrides: {},                     // wyjątki: { "2026-10": [1, 2, 3] }
  nameDisplay: readNameDisplay(),         // 'short' (z trzema kropkami) albo 'full'
};
const listeners = new Set();

export const getState = () => state;
export const subscribe = (fn) => listeners.add(fn);
const notify = () => listeners.forEach((fn) => fn(state));

// --- Pełne lub skrócone nazwy przedmiotów ---
export const showFullNames = (s = state) => s.nameDisplay === NAME_DISPLAY.FULL;

export function setNameDisplay(mode) {
  state.nameDisplay = mode === NAME_DISPLAY.FULL ? NAME_DISPLAY.FULL : NAME_DISPLAY.SHORT;
  try {
    localStorage.setItem(NAME_DISPLAY_KEY, state.nameDisplay);
  } catch {
    // brak dostępu do localStorage - ustawienie działa do odświeżenia strony
  }
  notify();
}

// --- Widoczne dni tygodnia ---
export const visibleDaysOf = (s = state, month = s.month) => s.monthOverrides[toMonthKey(month)] ?? s.visibleDays;

export async function setVisibleDays(days, { allMonths }) {
  if (allMonths) {
    state.visibleDays = days;
    state.monthOverrides = {}; // ustawienie ogólne zastępuje wyjątki
  } else {
    state.monthOverrides = { ...state.monthOverrides, [toMonthKey(state.month)]: days };
  }
  notify(); // natychmiastowe odświeżenie kalendarza
  await profileApi.updateSettings({ visibleDays: state.visibleDays, monthOverrides: state.monthOverrides });
}

// --- Zajęcia jednego dnia (posortowane po godzinie) ---
export const classesOfDay = (dateKey) =>
  state.classes
    .filter((c) => c.date === dateKey);

// --- Dane ---
export async function load() {
  const [subjects, classes, settings] = await Promise.all([
    subjectsApi.list(),
    classesApi.list(),
    profileApi.getSettings(),
  ]);

  state.subjects = subjects;
  state.classes = classes;
  state.visibleDays = settings?.visible_days ?? [...DEFAULT_VISIBLE_DAYS];
  state.monthOverrides = settings?.month_overrides ?? {};
  notify();
}

export function shiftMonth(delta) {
  state.month = new Date(state.month.getFullYear(), state.month.getMonth() + delta, 1);
  notify();
}

export function goToToday() {
  state.month = startOfMonth(new Date());
  notify();
}

export async function addSubject(name, color) {
  state.subjects.push(await subjectsApi.add(name, color));
  notify();
}

export async function removeSubject(id) {
  await subjectsApi.remove(id);
  state.subjects = state.subjects.filter((s) => s.id !== id);
  state.classes = state.classes.filter((c) => c.subject_id !== id);
  notify();
}

// Data i-tego wystąpienia zajęć (i = 0 to pierwsze zajęcia).
// Liczymy zawsze od pierwszej daty, żeby np. 31. dzień nie "przesuwał się" po krótkim miesiącu.
function nthOccurrence(first, repeat, i) {
  if (repeat === REPEAT.WEEKLY) return addDays(first, i * 7);
  if (repeat === REPEAT.MONTHLY) return addMonths(first, i);
  if (repeat === REPEAT.TWO_MONTHS) return addMonths(first, i * 2);
  return first;
}

export async function addClassSeries({ subjectId, date, repeat, repeatCount }) {
  const first = fromDateKey(date);
  const rows = Array.from({ length: repeatCount + 1 }, (_, i) => ({
    subject_id: subjectId,
    date: toDateKey(nthOccurrence(first, repeat, i)),
    status: STATUS.PLANNED,
  }));
  state.classes.push(...(await classesApi.addMany(rows)));
  notify();
}

export async function setClassStatus(id, status) {
  await classesApi.setStatus(id, status);
  state.classes.find((c) => c.id === id).status = status;
  notify();
}

export async function removeClass(id) {
  await classesApi.remove(id);
  state.classes = state.classes.filter((c) => c.id !== id);
  notify();
}

export function attendanceStats(subjectId) {
  const mine = state.classes.filter((c) => c.subject_id === subjectId);
  const count = (status) => mine.filter((c) => c.status === status).length;
  const present = count(STATUS.PRESENT);
  const absent = count(STATUS.ABSENT);
  const held = present + absent;
  // Procent liczą tylko zajęcia z zaznaczoną obecnością lub nieobecnością.
  // Odwołane, zaplanowane i bez sprawdzania obecności nie wpływają na wynik.
  return {
    total: mine.length,
    present,
    absent,
    cancelled: count(STATUS.CANCELLED),
    noCheck: count(STATUS.NO_CHECK),
    planned: count(STATUS.PLANNED),
    percent: held ? Math.round((present / held) * 100) : null,
  };
}
