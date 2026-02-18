/**
 * crud.js
 * Operaciones CRUD puras sobre el estado de la app.
 * Cada función recibe el estado actual y devuelve el NUEVO estado (inmutable).
 *
 * Nueva estructura de LogEntry:
 * {
 *   id, date, meal,
 *   type: 'tupper' | 'item',
 *   items: [{ foodId, amountGrams }]
 * }
 */

// ─── FOODS ────────────────────────────────────────────────────────────────────

export function addFood(state, foodData) {
  const newFood = {
    id:        crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    ...foodData,
  };
  return { ...state, foods: [...state.foods, newFood] };
}

export function updateFood(state, id, updates) {
  return {
    ...state,
    foods: state.foods.map(f => f.id === id ? { ...f, ...updates } : f),
  };
}

/**
 * Elimina un alimento.
 * Verifica que no esté en uso en algún log existente.
 * @returns {{ newState, error: string|null }}
 */
export function deleteFood(state, id) {
  const inUse = state.logs.some(log =>
    log.items && log.items.some(item => item.foodId === id)
  );
  if (inUse) {
    return {
      newState: state,
      error: 'Este alimento tiene registros en el historial. Elimina los registros primero.',
    };
  }
  return {
    newState: { ...state, foods: state.foods.filter(f => f.id !== id) },
    error: null,
  };
}

// ─── LOG ENTRIES ──────────────────────────────────────────────────────────────

/**
 * Agrega un nuevo log de consumo.
 * @param {AppState} state
 * @param {Object}   logData - { date, meal, type, items: [{foodId, amountGrams}] }
 * @returns {AppState}
 */
export function addLog(state, logData) {
  const newLog = {
    id: crypto.randomUUID(),
    ...logData,
  };
  return { ...state, logs: [...state.logs, newLog] };
}

/**
 * Elimina un log del historial.
 * @param {AppState} state
 * @param {string}   id
 * @returns {AppState}
 */
export function removeLog(state, id) {
  return { ...state, logs: state.logs.filter(l => l.id !== id) };
}

// ─── GOALS ────────────────────────────────────────────────────────────────────

export function updateGoals(state, goals) {
  return { ...state, goals: { ...state.goals, ...goals } };
}

// ─── UTILIDADES ───────────────────────────────────────────────────────────────

/**
 * Devuelve la fecha de hoy en formato "YYYY-MM-DD" (hora local).
 */
export function getTodayDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * "YYYY-MM-DD" → "Lunes 17 de febrero de 2026"
 */
export function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('es-MX', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

/**
 * "YYYY-MM-DD" → "17/02/2026"
 */
export function formatDateShort(dateStr) {
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

/**
 * Exporta el estado completo como archivo JSON descargable.
 */
export function exportAsJSON(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `fitc_backup_${getTodayDate()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
