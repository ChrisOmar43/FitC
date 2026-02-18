/**
 * app.js
 * Punto de entrada de FitC.
 * - Inicializa el estado (localStorage + seeds la primera vez)
 * - Maneja la navegación por tabs (#hash)
 * - Delega todos los eventos (click, submit) al handler correcto
 * - Re-renderiza la vista tras cada cambio de estado
 */

import { loadState, saveState }     from './data/store.js';
import { SEED_FOODS }               from './data/seeds.js';
import { renderDashboard }          from './views/dashboard.js';
import { renderFoods }              from './views/foods.js';
import { calculateDayTotals }       from './logic/macros.js';
import {
  addFood, updateFood, deleteFood,
  addLog, removeLog,
  updateGoals,
  getTodayDate, formatDateShort, exportAsJSON,
} from './logic/crud.js';

// ─── Estado global ─────────────────────────────────────────────────────────────

let state = loadState();

// Precargar seeds la primera vez (localStorage vacío)
if (!state.foods.length) {
  state = { ...state, foods: SEED_FOODS };
  saveState(state);
}

// Estado de UI (no persiste en localStorage)
const ui = {
  activeTab:     'dashboard',
  editingFoodId: null,
  currentDate:   getTodayDate(),
};

// ─── Contenedor principal ──────────────────────────────────────────────────────

const appEl = document.getElementById('app');

// ─── Render ────────────────────────────────────────────────────────────────────

function render() {
  let html = '';

  switch (ui.activeTab) {
    case 'dashboard': html = renderDashboard(state, ui.currentDate); break;
    case 'foods':     html = renderFoods(state, ui.editingFoodId);   break;
    case 'history':   html = renderHistory(state);                   break;
    case 'settings':  html = renderSettings(state);                  break;
    default:          html = '<p>Vista no encontrada.</p>';
  }

  appEl.innerHTML = html;
  highlightActiveTab();
}

function highlightActiveTab() {
  document.querySelectorAll('.tab-link').forEach(link => {
    link.classList.toggle('tab-link--active', link.dataset.tab === ui.activeTab);
  });
}

// ─── Navegación por hash ───────────────────────────────────────────────────────

function handleHashChange() {
  const hash     = location.hash.replace('#', '') || 'dashboard';
  const validTabs = ['dashboard', 'foods', 'history', 'settings'];
  ui.activeTab   = validTabs.includes(hash) ? hash : 'dashboard';
  ui.editingFoodId = null;
  render();
}

window.addEventListener('hashchange', handleHashChange);

// ─── Event delegation ──────────────────────────────────────────────────────────
// Un solo listener por evento en el contenedor raíz.
// Identifica la acción por data-action del elemento más cercano.

appEl.addEventListener('click',  handleClick);
appEl.addEventListener('submit', handleSubmit);
appEl.addEventListener('change', handleChange);

// ─── Handler de clicks ────────────────────────────────────────────────────────

function handleClick(e) {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  // No prevenir el default aquí — solo lo prevenimos donde es necesario
  const { action, id, meal, type } = btn.dataset;

  switch (action) {

    // ── Tarjeta expandible ──

    case 'toggle-meal': {
      e.preventDefault();
      const card    = document.getElementById(`meal-card-${meal}`);
      const body    = card?.querySelector('.meal-card__body');
      const chevron = card?.querySelector('.meal-card__chevron');
      if (!body) return;
      const isOpen = body.style.display !== 'none';
      body.style.display = isOpen ? 'none' : 'block';
      if (chevron) chevron.textContent = isOpen ? '▼' : '▲';
      card?.classList.toggle('meal-card--expanded', !isOpen);
      break;
    }

    // ── Formulario multi-paso del dashboard ──

    case 'show-add-form': {
      e.preventDefault();
      const container = document.getElementById(`add-form-${meal}`);
      const trigger   = btn;
      if (!container) return;
      container.style.display = 'block';
      trigger.style.display   = 'none';
      showFormStep(container, 'choose');
      break;
    }

    case 'hide-add-form': {
      e.preventDefault();
      const container = document.getElementById(`add-form-${meal}`);
      const trigger   = appEl.querySelector(`[data-action="show-add-form"][data-meal="${meal}"]`);
      if (container) container.style.display = 'none';
      if (trigger)   trigger.style.display   = '';
      break;
    }

    case 'choose-entry-type': {
      e.preventDefault();
      const container = document.getElementById(`add-form-${meal}`);
      if (container) showFormStep(container, type); // 'tupper', 'accompaniment', 'drink'
      break;
    }

    case 'back-to-choose': {
      e.preventDefault();
      const container = document.getElementById(`add-form-${meal}`);
      if (container) showFormStep(container, 'choose');
      break;
    }

    // ── Foods CRUD ──

    case 'edit-food':
      e.preventDefault();
      ui.editingFoodId = id;
      render();
      document.querySelector('.food-form')?.scrollIntoView({ behavior: 'smooth' });
      break;

    case 'cancel-edit-food':
      e.preventDefault();
      ui.editingFoodId = null;
      render();
      break;

    case 'delete-food': {
      e.preventDefault();
      if (!confirm('¿Eliminar este alimento?')) return;
      const { newState, error } = deleteFood(state, id);
      if (error) { alert(error); return; }
      state = newState;
      saveState(state);
      render();
      break;
    }

    // ── Log entries ──

    case 'remove-log': {
      e.preventDefault();
      if (!confirm('¿Eliminar este registro?')) return;
      state = removeLog(state, id);
      saveState(state);
      render();
      break;
    }

    // ── Ajustes ──

    case 'export-json':
      e.preventDefault();
      exportAsJSON(state);
      break;

    case 'import-json':
      e.preventDefault();
      document.getElementById('import-file-input')?.click();
      break;

    case 'reset-data': {
      e.preventDefault();
      if (!confirm('¿Resetear TODOS los datos? Esta acción no se puede deshacer.')) return;
      state = { ...state, foods: SEED_FOODS, logs: [] };
      saveState(state);
      render();
      break;
    }

    // ── Historial ──

    case 'go-day':
      e.preventDefault();
      ui.currentDate = btn.dataset.date;
      ui.activeTab   = 'dashboard';
      location.hash  = '#dashboard';
      render();
      break;

    case 'go-today':
      e.preventDefault();
      ui.currentDate = getTodayDate();
      ui.activeTab   = 'dashboard';
      location.hash  = '#dashboard';
      render();
      break;
  }
}

// ─── Handler de submits ────────────────────────────────────────────────────────

function handleSubmit(e) {
  // Buscar el formulario con data-action más cercano al target
  const form = e.target.closest('form[data-action]');
  if (!form) return;
  e.preventDefault();

  const { action, type } = form.dataset;

  switch (action) {

    // ── Agregar alimento ──
    case 'add-food':
    case 'update-food': {
      const data = parseFoodForm(form);
      if (!data) return;
      if (action === 'add-food') {
        state = addFood(state, data);
      } else {
        state = updateFood(state, form.dataset.id, data);
        ui.editingFoodId = null;
      }
      saveState(state);
      render();
      break;
    }

    // ── Agregar log (tupper o item) ──
    case 'add-log': {
      // El meal y date están en el contenedor padre, no en el form
      const container = form.closest('.add-form-container');
      if (!container) { console.error('FitC: no se encontró .add-form-container'); return; }

      const meal = container.dataset.meal;
      const date = container.dataset.date;
      let items;

      if (type === 'tupper') {
        const proteinFoodId = form.querySelector('[name="protein_food"]').value;
        const proteinGrams  = parseFloat(form.querySelector('[name="protein_grams"]').value);
        const carbFoodId    = form.querySelector('[name="carb_food"]').value;
        const carbGrams     = parseFloat(form.querySelector('[name="carb_grams"]').value);

        if (!proteinFoodId || !carbFoodId) {
          alert('Selecciona la fuente de proteína y de carbohidrato.'); return;
        }
        if (isNaN(proteinGrams) || proteinGrams <= 0 || isNaN(carbGrams) || carbGrams <= 0) {
          alert('Ingresa los gramos de cada alimento.'); return;
        }
        items = [
          { foodId: proteinFoodId, amountGrams: proteinGrams },
          { foodId: carbFoodId,    amountGrams: carbGrams    },
        ];
      } else {
        // item (accompaniment o drink)
        const foodId      = form.querySelector('[name="item_food"]').value;
        const amountGrams = parseFloat(form.querySelector('[name="item_grams"]').value);

        if (!foodId) {
          alert('Selecciona un alimento.'); return;
        }
        if (isNaN(amountGrams) || amountGrams <= 0) {
          alert('Ingresa los gramos o mililitros.'); return;
        }
        items = [{ foodId, amountGrams }];
      }

      state = addLog(state, { date, meal, type, items });
      saveState(state);
      render();
      break;
    }

    // ── Guardar objetivos ──
    case 'update-goals': {
      const goals = parseGoalsForm(form);
      if (!goals) return;
      state = updateGoals(state, goals);
      saveState(state);
      alert('Objetivos guardados correctamente.');
      render();
      break;
    }
  }
}

// ─── Handler de change ─────────────────────────────────────────────────────────

function handleChange(e) {
  const el = e.target;

  // Importar JSON desde archivo
  if (el.id === 'import-file-input') {
    importFromJSON(el);
  }
}

// ─── Helpers de navegación de pasos ───────────────────────────────────────────

/**
 * Muestra el paso indicado y oculta los demás dentro del contenedor.
 * @param {HTMLElement} container
 * @param {string}      stepName  - Valor de data-step a mostrar
 */
function showFormStep(container, stepName) {
  container.querySelectorAll('.form-step').forEach(step => {
    step.style.display = step.dataset.step === stepName ? 'block' : 'none';
  });
}

// ─── Helpers de parsing de formularios ────────────────────────────────────────

function parseFoodForm(form) {
  const name     = form.querySelector('[name="name"]').value.trim();
  const category = form.querySelector('[name="category"]').value;
  const calories = parseFloat(form.querySelector('[name="calories"]').value);
  const protein  = parseFloat(form.querySelector('[name="protein"]').value);
  const carbs    = parseFloat(form.querySelector('[name="carbs"]').value);
  const fat      = parseFloat(form.querySelector('[name="fat"]').value);

  if (!name) { alert('El nombre es obligatorio.'); return null; }
  if ([calories, protein, carbs, fat].some(isNaN)) {
    alert('Todos los valores de macros deben ser números.'); return null;
  }
  return { name, category, macrosPer100g: { calories, protein, carbs, fat } };
}

function parseGoalsForm(form) {
  const calories = parseFloat(form.querySelector('[name="goal_calories"]').value);
  const protein  = parseFloat(form.querySelector('[name="goal_protein"]').value);
  const carbs    = parseFloat(form.querySelector('[name="goal_carbs"]').value);
  const fat      = parseFloat(form.querySelector('[name="goal_fat"]').value);

  if ([calories, protein, carbs, fat].some(v => isNaN(v) || v <= 0)) {
    alert('Todos los objetivos deben ser números positivos.'); return null;
  }
  return { calories, protein, carbs, fat };
}

// ─── Vista: Historial ──────────────────────────────────────────────────────────

function renderHistory(state) {
  const { foods, logs, goals } = state;

  // Solo logs con el formato nuevo (tienen items)
  const validLogs = logs.filter(l => l.items && Array.isArray(l.items));
  const dates = [...new Set(validLogs.map(l => l.date))].sort().reverse();

  if (!dates.length) {
    return `
      <section class="view-history">
        <h2 class="view-title">Historial</h2>
        <div class="card">
          <p class="empty-state">Aún no hay registros en el historial.</p>
        </div>
      </section>
    `;
  }

  const rows = dates.map(date => {
    const totals = calculateDayTotals(logs, foods, date);
    const count  = validLogs.filter(l => l.date === date).length;
    const pctCal = goals.calories
      ? `${Math.round(totals.calories / goals.calories * 100)}%`
      : '—';

    return `
      <tr>
        <td>
          <button class="btn btn--link" data-action="go-day" data-date="${date}">
            ${formatDateShort(date)}
          </button>
        </td>
        <td class="td-num">${Math.round(totals.calories)} <small>(${pctCal})</small></td>
        <td class="td-num">${totals.protein} g</td>
        <td class="td-num">${totals.carbs} g</td>
        <td class="td-num">${totals.fat} g</td>
        <td class="td-num">${count}</td>
      </tr>
    `;
  }).join('');

  return `
    <section class="view-history">
      <h2 class="view-title">Historial</h2>
      <div class="card table-wrapper">
        <table class="table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Calorías</th>
              <th>Proteína</th>
              <th>Carbos</th>
              <th>Grasas</th>
              <th>Registros</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>
  `;
}

// ─── Vista: Ajustes ────────────────────────────────────────────────────────────

function renderSettings(state) {
  const { goals } = state;

  return `
    <section class="view-settings">
      <h2 class="view-title">Ajustes</h2>

      <!-- Objetivos diarios -->
      <form class="card" data-action="update-goals">
        <h3 class="card-title">Objetivos diarios</h3>
        <div class="form-row form-row--macros">
          <div class="form-group">
            <label class="label">Calorías (kcal)</label>
            <input type="number" name="goal_calories" class="input"
                   value="${goals.calories}" min="500" max="10000" required />
          </div>
          <div class="form-group">
            <label class="label">Proteína (g)</label>
            <input type="number" name="goal_protein" class="input"
                   value="${goals.protein}" min="10" max="500" required />
          </div>
          <div class="form-group">
            <label class="label">Carbos (g)</label>
            <input type="number" name="goal_carbs" class="input"
                   value="${goals.carbs}" min="10" max="1000" required />
          </div>
          <div class="form-group">
            <label class="label">Grasas (g)</label>
            <input type="number" name="goal_fat" class="input"
                   value="${goals.fat}" min="10" max="500" required />
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn--primary">Guardar objetivos</button>
        </div>
      </form>

      <!-- Datos -->
      <div class="card">
        <h3 class="card-title">Datos</h3>
        <p class="hint">Exporta tus datos como respaldo o para migrar a otro dispositivo.</p>
        <div class="form-actions">
          <button class="btn btn--primary" data-action="export-json">Exportar JSON</button>
          <button class="btn btn--ghost"   data-action="import-json">Importar JSON</button>
          <input type="file" id="import-file-input" accept=".json" style="display:none" />
        </div>
        <hr class="divider" />
        <p class="hint hint--danger">Zona de peligro</p>
        <button class="btn btn--danger" data-action="reset-data">
          Resetear todos los datos
        </button>
      </div>

      <div class="card">
        <p class="hint">FitC v1.0 · Datos guardados localmente en tu navegador.</p>
      </div>
    </section>
  `;
}

// ─── Importar JSON ────────────────────────────────────────────────────────────

function importFromJSON(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const imported = JSON.parse(e.target.result);
      if (!imported.foods || !imported.logs || !imported.goals) {
        throw new Error('Formato inválido');
      }
      if (!confirm('¿Reemplazar todos los datos con el archivo importado?')) return;
      state = { foods: imported.foods, logs: imported.logs, goals: imported.goals };
      saveState(state);
      render();
      alert('Datos importados correctamente.');
    } catch {
      alert('El archivo JSON no tiene el formato correcto de FitC.');
    }
  };
  reader.readAsText(file);
}

// ─── Inicialización ────────────────────────────────────────────────────────────

handleHashChange();
