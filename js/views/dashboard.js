/**
 * dashboard.js
 * Vista principal del día con tarjetas colapsables por comida.
 *
 * Cada tarjeta muestra:
 *  - Nombre del horario + resumen (N registros · X kcal)
 *  - Al expandirla: entradas registradas + formulario multi-paso
 *
 * La expansión/colapso se hace con DOM (toggle display) para no
 * perder el estado del formulario al cambiar de paso.
 */

import { calculateLogMacros, calculateDayTotals, calcPercent } from '../logic/macros.js';
import { formatDate } from '../logic/crud.js';

const MEAL_LABELS = {
  breakfast: '🌅 Desayuno',
  lunch:     '☀️ Almuerzo',
  comida:    '🍽️ Comida',
  snack:     '🍎 Snack',
  dinner:    '🌙 Cena',
};
const MEAL_ORDER = ['breakfast', 'lunch', 'comida', 'snack', 'dinner'];

// ─── Render principal ──────────────────────────────────────────────────────────

export function renderDashboard(state, date) {
  const { foods, logs, goals } = state;
  const totals  = calculateDayTotals(logs, foods, date);
  const dayLogs = logs.filter(l => l.date === date);

  const byMeal = {};
  for (const meal of MEAL_ORDER) {
    byMeal[meal] = dayLogs.filter(l => l.meal === meal);
  }

  return `
    <section class="dashboard">

      <div class="day-header">
        <h2 class="day-title">${formatDate(date)}</h2>
      </div>

      ${renderMacroSummary(totals, goals)}

      <!-- Tarjetas por horario -->
      <div class="meals-grid">
        ${MEAL_ORDER.map(meal =>
          renderMealCard(meal, byMeal[meal], foods, date)
        ).join('')}
      </div>

    </section>
  `;
}

// ─── Resumen de macros ─────────────────────────────────────────────────────────

function renderMacroSummary(totals, goals) {
  return `
    <div class="macro-summary">
      <h3 class="summary-title">Macros del día</h3>
      <div class="macro-grid">
        ${renderMacroBar('Calorías', totals.calories, goals.calories, 'kcal', 'calories')}
        ${renderMacroBar('Proteína', totals.protein,  goals.protein,  'g',    'protein')}
        ${renderMacroBar('Carbos',   totals.carbs,    goals.carbs,    'g',    'carbs')}
        ${renderMacroBar('Grasas',   totals.fat,      goals.fat,      'g',    'fat')}
      </div>
    </div>
  `;
}

function renderMacroBar(label, current, goal, unit, type) {
  const pct    = calcPercent(current, goal);
  const capped = Math.min(pct, 100);
  const over   = pct > 100;
  return `
    <div class="macro-bar-item">
      <div class="macro-bar-header">
        <span class="macro-label">${label}</span>
        <span class="macro-values">${current} / ${goal} ${unit}</span>
      </div>
      <div class="macro-bar-track">
        <div class="macro-bar-fill macro-bar--${type} ${over ? 'macro-bar--over' : ''}"
             style="width: ${capped}%"></div>
      </div>
      <span class="macro-pct ${over ? 'macro-pct--over' : ''}">${pct}%</span>
    </div>
  `;
}

// ─── Tarjeta de comida ─────────────────────────────────────────────────────────

function renderMealCard(meal, mealLogs, foods, date) {
  const label = MEAL_LABELS[meal];

  // Calcular calorías de esta comida para el resumen
  let mealCal = 0;
  for (const log of mealLogs) {
    if (!log.items) continue;
    mealCal += calculateLogMacros(log, foods).calories;
  }
  mealCal = Math.round(mealCal * 10) / 10;

  const hasEntries  = mealLogs.length > 0;
  const summaryText = hasEntries
    ? `${mealLogs.length} registro${mealLogs.length > 1 ? 's' : ''} · ${mealCal} kcal`
    : 'Sin registros';

  // Listas filtradas de alimentos para los formularios
  const proteinFoods = foods.filter(f => f.category === 'protein');
  const carbFoods    = foods.filter(f => f.category === 'carb');
  const accompFoods  = foods.filter(f => f.category === 'accompaniment');
  const drinkFoods   = foods.filter(f => f.category === 'drink');

  return `
    <div class="meal-card ${hasEntries ? 'meal-card--has-entries' : ''}"
         id="meal-card-${meal}">

      <!-- Encabezado: siempre visible, clic para expandir -->
      <div class="meal-card__header" data-action="toggle-meal" data-meal="${meal}">
        <div class="meal-card__info">
          <span class="meal-card__title">${label}</span>
          <span class="meal-card__summary ${hasEntries ? 'meal-card__summary--filled' : ''}">
            ${summaryText}
          </span>
        </div>
        <span class="meal-card__chevron" aria-hidden="true">▼</span>
      </div>

      <!-- Cuerpo: oculto por defecto, se muestra al expandir -->
      <div class="meal-card__body" style="display:none">

        <!-- Lista de registros -->
        <div class="meal-logs" id="logs-${meal}">
          ${hasEntries
            ? mealLogs.map(log => renderLogEntry(log, foods)).join('')
            : '<p class="empty-meal">Aún no hay registros para esta comida.</p>'}
        </div>

        <!-- Botón disparador del formulario -->
        <button class="btn btn--ghost btn--sm add-trigger"
                data-action="show-add-form" data-meal="${meal}">
          + Agregar
        </button>

        <!-- Formulario multi-paso (oculto hasta que se presione "+ Agregar") -->
        <div class="add-form-container" id="add-form-${meal}"
             data-meal="${meal}" data-date="${date}" style="display:none">

          <!-- Paso 1: Elegir tipo -->
          <div class="form-step" data-step="choose">
            <p class="step-label">¿Qué vas a registrar?</p>
            <div class="type-buttons">
              <button class="btn btn--type" data-action="choose-entry-type"
                      data-type="tupper" data-meal="${meal}">
                🥡 Fue tupper
              </button>
              <button class="btn btn--type" data-action="choose-entry-type"
                      data-type="accompaniment" data-meal="${meal}">
                🥗 Acompañamiento
              </button>
              <button class="btn btn--type" data-action="choose-entry-type"
                      data-type="drink" data-meal="${meal}">
                🥤 Bebida
              </button>
            </div>
            <button class="btn btn--ghost btn--sm"
                    data-action="hide-add-form" data-meal="${meal}">
              Cancelar
            </button>
          </div>

          <!-- Paso 2a: Tupper (proteína + carbohidrato) -->
          <div class="form-step" data-step="tupper" style="display:none">
            <p class="step-label">🥡 Tupper</p>
            <form data-action="add-log" data-type="tupper">
              <div class="ingredient-block">
                <label class="label">Fuente de proteína</label>
                <div class="form-row form-row--inline">
                  <select name="protein_food" class="input input--select" required>
                    <option value="">-- Selecciona --</option>
                    ${proteinFoods.map(f =>
                      `<option value="${f.id}">${f.name}</option>`
                    ).join('')}
                  </select>
                  <div class="grams-wrap">
                    <input type="number" name="protein_grams" class="input input--grams"
                           placeholder="200" min="1" step="5" required />
                    <span class="unit-label">g</span>
                  </div>
                </div>
                ${!proteinFoods.length
                  ? '<p class="hint">Agrega alimentos de tipo Proteína en la pestaña Alimentos.</p>'
                  : ''}
              </div>

              <div class="ingredient-block">
                <label class="label">Fuente de carbohidrato</label>
                <div class="form-row form-row--inline">
                  <select name="carb_food" class="input input--select" required>
                    <option value="">-- Selecciona --</option>
                    ${carbFoods.map(f =>
                      `<option value="${f.id}">${f.name}</option>`
                    ).join('')}
                  </select>
                  <div class="grams-wrap">
                    <input type="number" name="carb_grams" class="input input--grams"
                           placeholder="150" min="1" step="5" required />
                    <span class="unit-label">g</span>
                  </div>
                </div>
                ${!carbFoods.length
                  ? '<p class="hint">Agrega alimentos de tipo Carbohidrato en la pestaña Alimentos.</p>'
                  : ''}
              </div>

              <div class="form-actions">
                <button type="submit" class="btn btn--primary">Agregar tupper</button>
                <button type="button" class="btn btn--ghost"
                        data-action="back-to-choose" data-meal="${meal}">← Volver</button>
              </div>
            </form>
          </div>

          <!-- Paso 2b: Acompañamiento -->
          <div class="form-step" data-step="accompaniment" style="display:none">
            <p class="step-label">🥗 Acompañamiento</p>
            <form data-action="add-log" data-type="item">
              <div class="form-row form-row--inline">
                <select name="item_food" class="input input--select" required>
                  <option value="">-- Selecciona --</option>
                  ${accompFoods.map(f =>
                    `<option value="${f.id}">${f.name}</option>`
                  ).join('')}
                </select>
                <div class="grams-wrap">
                  <input type="number" name="item_grams" class="input input--grams"
                         placeholder="100" min="1" step="5" required />
                  <span class="unit-label">g</span>
                </div>
              </div>
              ${!accompFoods.length
                ? '<p class="hint">Agrega alimentos de tipo Acompañamiento en la pestaña Alimentos.</p>'
                : ''}
              <div class="form-actions">
                <button type="submit" class="btn btn--primary">Agregar</button>
                <button type="button" class="btn btn--ghost"
                        data-action="back-to-choose" data-meal="${meal}">← Volver</button>
              </div>
            </form>
          </div>

          <!-- Paso 2c: Bebida -->
          <div class="form-step" data-step="drink" style="display:none">
            <p class="step-label">🥤 Bebida</p>
            <form data-action="add-log" data-type="item">
              <div class="form-row form-row--inline">
                <select name="item_food" class="input input--select" required>
                  <option value="">-- Selecciona --</option>
                  ${drinkFoods.map(f =>
                    `<option value="${f.id}">${f.name}</option>`
                  ).join('')}
                </select>
                <div class="grams-wrap">
                  <input type="number" name="item_grams" class="input input--grams"
                         placeholder="250" min="1" step="10" required />
                  <span class="unit-label">ml</span>
                </div>
              </div>
              ${!drinkFoods.length
                ? '<p class="hint">Agrega alimentos de tipo Bebida en la pestaña Alimentos.</p>'
                : ''}
              <div class="form-actions">
                <button type="submit" class="btn btn--primary">Agregar</button>
                <button type="button" class="btn btn--ghost"
                        data-action="back-to-choose" data-meal="${meal}">← Volver</button>
              </div>
            </form>
          </div>

        </div><!-- /add-form-container -->
      </div><!-- /meal-card__body -->
    </div><!-- /meal-card -->
  `;
}

// ─── Log entry ─────────────────────────────────────────────────────────────────

function renderLogEntry(log, foods) {
  if (!log.items || !Array.isArray(log.items)) {
    return `
      <div class="log-entry log-entry--missing">
        <span class="log-entry__name">Registro antiguo (formato incompatible)</span>
        <button class="btn btn--danger btn--sm"
                data-action="remove-log" data-id="${log.id}">✕</button>
      </div>
    `;
  }

  const macros = calculateLogMacros(log, foods);
  let description = '';

  if (log.type === 'tupper') {
    const parts = log.items.map(item => {
      const f = foods.find(x => x.id === item.foodId);
      return f
        ? `${f.name} <em>${item.amountGrams}g</em>`
        : '<span class="missing-food">eliminado</span>';
    });
    description = `🥡 ${parts.join(' + ')}`;
  } else {
    const item = log.items[0];
    const f    = foods.find(x => x.id === item?.foodId);
    const icon = log.type === 'drink' ? '🥤' : '🥗';
    description = f
      ? `${icon} ${f.name} <em>${item.amountGrams}g</em>`
      : `${icon} <span class="missing-food">Alimento eliminado</span>`;
  }

  return `
    <div class="log-entry">
      <div class="log-entry__info">
        <span class="log-entry__name">${description}</span>
        <span class="log-entry__macros">
          ${macros.calories} kcal &nbsp;·&nbsp;
          P ${macros.protein}g &nbsp;·&nbsp;
          C ${macros.carbs}g &nbsp;·&nbsp;
          G ${macros.fat}g
        </span>
      </div>
      <button class="btn btn--danger btn--sm"
              data-action="remove-log" data-id="${log.id}">✕</button>
    </div>
  `;
}
