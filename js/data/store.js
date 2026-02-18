/**
 * store.js
 * Capa de persistencia. Lee y escribe el estado completo de la app
 * en localStorage bajo la clave "fitc_app".
 *
 * Forma del estado (AppState):
 * {
 *   foods:   Food[],
 *   tuppers: Tupper[],
 *   logs:    LogEntry[],
 *   goals:   UserGoals
 * }
 */

const STORAGE_KEY = 'fitc_app';

/** Objetivos diarios por defecto (se pueden editar en Ajustes) */
const DEFAULT_GOALS = {
  calories: 2000,
  protein:  150,
  carbs:    200,
  fat:      60,
};

/** Estado vacío de la app cuando no hay datos en localStorage */
const EMPTY_STATE = {
  foods:   [],
  tuppers: [],
  logs:    [],
  goals:   { ...DEFAULT_GOALS },
};

/**
 * Carga el estado desde localStorage.
 * Si no existe, devuelve el estado vacío con los seeds precargados.
 * @returns {AppState}
 */
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY_STATE, goals: { ...DEFAULT_GOALS } };
    const parsed = JSON.parse(raw);
    // Garantizar que siempre existan todas las claves aunque el JSON sea antiguo
    return {
      foods:   parsed.foods   ?? [],
      tuppers: parsed.tuppers ?? [],
      logs:    parsed.logs    ?? [],
      goals:   parsed.goals   ?? { ...DEFAULT_GOALS },
    };
  } catch (e) {
    console.error('FitC: error leyendo localStorage, usando estado vacío.', e);
    return { ...EMPTY_STATE, goals: { ...DEFAULT_GOALS } };
  }
}

/**
 * Guarda el estado completo en localStorage.
 * Se llama cada vez que el estado cambia.
 * @param {AppState} state
 */
export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('FitC: error escribiendo en localStorage.', e);
  }
}

/**
 * Borra todos los datos de la app (usado en Ajustes → Resetear).
 * Después de llamar esto, recargar la página restaura los seeds.
 */
export function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}

export { DEFAULT_GOALS };
