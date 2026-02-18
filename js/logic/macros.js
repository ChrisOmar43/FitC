/**
 * macros.js
 * Lógica pura de cálculo de macronutrientes.
 *
 * Nueva estructura de LogEntry:
 * {
 *   id, date, meal,
 *   type: 'tupper' | 'item',
 *   items: [{ foodId, amountGrams }]   ← siempre un array
 * }
 * - tupper: 2 items (proteína + carbohidrato)
 * - item:   1 item  (acompañamiento o bebida)
 */

/**
 * Calcula los macros de un solo LogEntry sumando sus items.
 * @param {Object} logEntry  - LogEntry con propiedad `items`
 * @param {Array}  foods     - Lista completa de Foods
 * @returns {{ calories, protein, carbs, fat }}
 */
export function calculateLogMacros(logEntry, foods) {
  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };

  for (const item of logEntry.items) {
    const food = foods.find(f => f.id === item.foodId);
    if (!food) continue;

    const factor = item.amountGrams / 100;
    totals.calories += food.macrosPer100g.calories * factor;
    totals.protein  += food.macrosPer100g.protein  * factor;
    totals.carbs    += food.macrosPer100g.carbs    * factor;
    totals.fat      += food.macrosPer100g.fat      * factor;
  }

  return roundMacros(totals);
}

/**
 * Calcula los macros totales de todos los logs de un día específico.
 * @param {Array}  logs  - Lista completa de LogEntry
 * @param {Array}  foods - Lista completa de Foods
 * @param {string} date  - "YYYY-MM-DD"
 * @returns {{ calories, protein, carbs, fat }}
 */
export function calculateDayTotals(logs, foods, date) {
  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };

  const dayLogs = logs.filter(l => l.date === date);

  for (const log of dayLogs) {
    // Ignorar logs del formato antiguo (sin items) en caso de migración
    if (!log.items || !Array.isArray(log.items)) continue;

    const logMacros = calculateLogMacros(log, foods);
    totals.calories += logMacros.calories;
    totals.protein  += logMacros.protein;
    totals.carbs    += logMacros.carbs;
    totals.fat      += logMacros.fat;
  }

  return roundMacros(totals);
}

/**
 * Calcula el porcentaje de avance respecto al objetivo diario.
 * @param {number} current
 * @param {number} goal
 * @returns {number} 0-∞, redondeado a 1 decimal
 */
export function calcPercent(current, goal) {
  if (!goal || goal <= 0) return 0;
  return Math.round((current / goal) * 1000) / 10;
}

/**
 * Redondea todos los macros a 1 decimal para evitar floating point noise.
 */
function roundMacros(macros) {
  return {
    calories: Math.round(macros.calories * 10) / 10,
    protein:  Math.round(macros.protein  * 10) / 10,
    carbs:    Math.round(macros.carbs    * 10) / 10,
    fat:      Math.round(macros.fat      * 10) / 10,
  };
}
