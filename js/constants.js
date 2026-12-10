export const STATUS = {
  PLANNED: 'planned',
  PRESENT: 'present',
  ABSENT: 'absent',
  CANCELLED: 'cancelled',
  NO_CHECK: 'no_check', // brak sprawdzania obecności
};
export const STATUS_ICON = { planned: '', present: '✓ ', absent: '✗ ', cancelled: '⊘ ', no_check: '○ ' };
export const STATUS_OPTIONS = [
  { status: STATUS.PRESENT, label: '✓ Byłam na zajęciach' },
  { status: STATUS.ABSENT, label: '✗ Nie byłam na zajęciach' },
  { status: STATUS.CANCELLED, label: '⊘ Zajęcia odwołane' },
  { status: STATUS.NO_CHECK, label: '○ Brak sprawdzania obecności' },
];

// Krótkie etykiety do wąskich przycisków (panel dnia)
export const STATUS_SHORT_LABELS = {
  [STATUS.PRESENT]: '✓ Byłam',
  [STATUS.ABSENT]: '✗ Nie byłam',
  [STATUS.CANCELLED]: '⊘ Odwołane',
  [STATUS.NO_CHECK]: '○ Bez sprawdzania',
};

export const SUBJECT_COLORS = ['#4f46e5', '#e11d74', '#0ea5a4', '#f59e0b', '#16a34a', '#9333ea', '#ef4444', '#0284c7'];
// Powtarzanie zajęć przy dodawaniu (przyciski w okienku "Nowe zajęcia")
export const REPEAT = {
  NONE: 'none',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  TWO_MONTHS: 'two_months',
};
export const REPEAT_OPTIONS = [
  { value: REPEAT.NONE, label: 'Jednorazowo' },
  { value: REPEAT.WEEKLY, label: 'Co tydzień' },
  { value: REPEAT.MONTHLY, label: 'Co miesiąc' },
  { value: REPEAT.TWO_MONTHS, label: 'Co 2 miesiące' },
];
export const MAX_REPEATS = 52;

export const WEEKDAYS = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'];
// Numery dni w JavaScript (0 = niedziela), w tej samej kolejności co WEEKDAYS.
export const WEEKDAY_JS_INDEXES = [1, 2, 3, 4, 5, 6, 0];
export const DEFAULT_VISIBLE_DAYS = WEEKDAY_JS_INDEXES;

export const GOOD_ATTENDANCE = 80;
export const MIN_ATTENDANCE = 50;

// Wyświetlanie nazw przedmiotów: skrócone (z „…") albo pełne
export const NAME_DISPLAY = { SHORT: 'short', FULL: 'full' };

export const MAX_SUBJECT_NAME_LENGTH = 150;
export const MOBILE_NAME_LIMIT = 50;
export const MOBILE_MAX_WIDTH_PX = 820;
