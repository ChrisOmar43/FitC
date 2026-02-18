/**
 * foods.js
 * Vista de CRUD de alimentos.
 * Categorías disponibles:
 *   protein, carb, accompaniment, drink, other
 */

const CATEGORY_LABELS = {
  protein:       'Proteína',
  carb:          'Carbohidrato',
  accompaniment: 'Acompañamiento',
  drink:         'Bebida',
  other:         'Otro',
};

/**
 * Renderiza la vista completa de alimentos.
 * @param {AppState}    state
 * @param {string|null} editingId
 * @returns {string} HTML
 */
export function renderFoods(state, editingId = null) {
  const { foods } = state;
  const editingFood = editingId ? foods.find(f => f.id === editingId) : null;

  return `
    <section class="view-foods">
      <h2 class="view-title">Alimentos</h2>
      <p class="view-desc">
        Cada alimento tiene sus macros por 100 g. Organízalos en categorías
        para que aparezcan en el lugar correcto al registrar una comida.
      </p>

      ${renderFoodForm(editingFood)}
      ${renderFoodTable(foods)}
    </section>
  `;
}

function renderFoodForm(food = null) {
  const isEditing = !!food;
  const v = {
    name:     food?.name                     ?? '',
    category: food?.category                 ?? 'protein',
    calories: food?.macrosPer100g.calories   ?? '',
    protein:  food?.macrosPer100g.protein    ?? '',
    carbs:    food?.macrosPer100g.carbs      ?? '',
    fat:      food?.macrosPer100g.fat        ?? '',
  };

  return `
    <form class="card food-form"
          data-action="${isEditing ? 'update-food' : 'add-food'}"
          ${isEditing ? `data-id="${food.id}"` : ''}>
      <h3 class="card-title">${isEditing ? 'Editar alimento' : 'Agregar alimento'}</h3>

      <div class="form-row">
        <div class="form-group form-group--wide">
          <label class="label">Nombre</label>
          <input type="text" name="name" class="input"
                 placeholder="Ej. Pechuga de pollo cocida"
                 value="${v.name}" required maxlength="80" />
        </div>
        <div class="form-group">
          <label class="label">Categoría</label>
          <select name="category" class="input input--select">
            ${Object.entries(CATEGORY_LABELS).map(([val, lbl]) =>
              `<option value="${val}" ${v.category === val ? 'selected' : ''}>${lbl}</option>`
            ).join('')}
          </select>
        </div>
      </div>

      <p class="form-section-label">Macros por 100 g</p>
      <div class="form-row form-row--macros">
        <div class="form-group">
          <label class="label">Calorías (kcal)</label>
          <input type="number" name="calories" class="input"
                 placeholder="0" value="${v.calories}" min="0" step="0.1" required />
        </div>
        <div class="form-group">
          <label class="label">Proteína (g)</label>
          <input type="number" name="protein" class="input"
                 placeholder="0" value="${v.protein}" min="0" step="0.1" required />
        </div>
        <div class="form-group">
          <label class="label">Carbos (g)</label>
          <input type="number" name="carbs" class="input"
                 placeholder="0" value="${v.carbs}" min="0" step="0.1" required />
        </div>
        <div class="form-group">
          <label class="label">Grasas (g)</label>
          <input type="number" name="fat" class="input"
                 placeholder="0" value="${v.fat}" min="0" step="0.1" required />
        </div>
      </div>

      <div class="form-actions">
        <button type="submit" class="btn btn--primary">
          ${isEditing ? 'Guardar cambios' : 'Agregar alimento'}
        </button>
        ${isEditing
          ? `<button type="button" class="btn btn--ghost"
                     data-action="cancel-edit-food">Cancelar</button>`
          : ''}
      </div>
    </form>
  `;
}

function renderFoodTable(foods) {
  if (!foods.length) {
    return `<div class="card"><p class="empty-state">No hay alimentos registrados aún.</p></div>`;
  }

  const rows = foods.map(food => `
    <tr>
      <td class="td-name">${food.name}</td>
      <td>
        <span class="badge badge--${food.category}">
          ${CATEGORY_LABELS[food.category] ?? food.category}
        </span>
      </td>
      <td class="td-num">${food.macrosPer100g.calories}</td>
      <td class="td-num">${food.macrosPer100g.protein}</td>
      <td class="td-num">${food.macrosPer100g.carbs}</td>
      <td class="td-num">${food.macrosPer100g.fat}</td>
      <td class="td-actions">
        <button class="btn btn--ghost btn--sm"
                data-action="edit-food" data-id="${food.id}">Editar</button>
        <button class="btn btn--danger btn--sm"
                data-action="delete-food" data-id="${food.id}">Eliminar</button>
      </td>
    </tr>
  `).join('');

  return `
    <div class="card table-wrapper">
      <table class="table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>kcal</th>
            <th>Prot (g)</th>
            <th>Carbs (g)</th>
            <th>Grasa (g)</th>
            <th></th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}
