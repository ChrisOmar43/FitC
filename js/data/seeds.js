/**
 * seeds.js
 * Alimentos de ejemplo. Categorías usadas en el nuevo flujo:
 *  - "protein"       → fuente de proteína (aparece en formulario de tupper)
 *  - "carb"          → fuente de carbohidrato (aparece en formulario de tupper)
 *  - "accompaniment" → acompañamiento (frijoles, ensalada, etc.)
 *  - "drink"         → bebida (agua, leche, jugo, etc.)
 *  - "other"         → otro
 */

export const SEED_FOODS = [
  // ── Proteínas ──────────────────────────────────────────────────────────────
  {
    id: 'seed-food-1',
    name: 'Pechuga de pollo cocida',
    category: 'protein',
    macrosPer100g: { calories: 165, protein: 31, carbs: 0,   fat: 3.6 },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-2',
    name: 'Carne molida de res (90/10)',
    category: 'protein',
    macrosPer100g: { calories: 176, protein: 26, carbs: 0,   fat: 7.8 },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-3',
    name: 'Atún en agua (escurrido)',
    category: 'protein',
    macrosPer100g: { calories: 116, protein: 26, carbs: 0,   fat: 1   },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-4',
    name: 'Huevo entero',
    category: 'protein',
    macrosPer100g: { calories: 155, protein: 13, carbs: 1.1, fat: 11  },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-11',
    name: 'Pierna/muslo de pollo cocido',
    category: 'protein',
    macrosPer100g: { calories: 184, protein: 26, carbs: 0,   fat: 8.4 },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-12',
    name: 'Lomo de cerdo cocido',
    category: 'protein',
    macrosPer100g: { calories: 189, protein: 27, carbs: 0,   fat: 8.5 },
    createdAt: new Date().toISOString(),
  },

  // ── Carbohidratos ──────────────────────────────────────────────────────────
  {
    id: 'seed-food-5',
    name: 'Arroz blanco cocido',
    category: 'carb',
    macrosPer100g: { calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-6',
    name: 'Pasta cocida',
    category: 'carb',
    macrosPer100g: { calories: 158, protein: 5.8, carbs: 31, fat: 0.9 },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-7',
    name: 'Tortilla de maíz',
    category: 'carb',
    macrosPer100g: { calories: 218, protein: 5.7, carbs: 46, fat: 2.5 },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-13',
    name: 'Papa cocida',
    category: 'carb',
    macrosPer100g: { calories: 87,  protein: 1.9, carbs: 20, fat: 0.1 },
    createdAt: new Date().toISOString(),
  },

  // ── Acompañamientos ────────────────────────────────────────────────────────
  {
    id: 'seed-food-8',
    name: 'Frijoles negros cocidos',
    category: 'accompaniment',
    macrosPer100g: { calories: 132, protein: 8.9, carbs: 24, fat: 0.5 },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-9',
    name: 'Brócoli cocido',
    category: 'accompaniment',
    macrosPer100g: { calories: 35,  protein: 2.4, carbs: 7.2, fat: 0.4 },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-14',
    name: 'Ensalada mixta',
    category: 'accompaniment',
    macrosPer100g: { calories: 20,  protein: 1.5, carbs: 3.5, fat: 0.2 },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-15',
    name: 'Aguacate',
    category: 'accompaniment',
    macrosPer100g: { calories: 160, protein: 2,   carbs: 9,   fat: 15  },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-16',
    name: 'Gelatina light',
    category: 'accompaniment',
    macrosPer100g: { calories: 10,  protein: 1.8, carbs: 0.6, fat: 0   },
    createdAt: new Date().toISOString(),
  },

  // ── Bebidas ────────────────────────────────────────────────────────────────
  {
    id: 'seed-food-17',
    name: 'Agua natural',
    category: 'drink',
    macrosPer100g: { calories: 0,  protein: 0,   carbs: 0,   fat: 0   },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-18',
    name: 'Leche entera',
    category: 'drink',
    macrosPer100g: { calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3 },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-19',
    name: 'Leche descremada',
    category: 'drink',
    macrosPer100g: { calories: 34, protein: 3.4, carbs: 5,   fat: 0.1 },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-20',
    name: 'Jugo de naranja natural',
    category: 'drink',
    macrosPer100g: { calories: 45, protein: 0.7, carbs: 10,  fat: 0.2 },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-food-21',
    name: 'Café negro (sin azúcar)',
    category: 'drink',
    macrosPer100g: { calories: 2,  protein: 0.3, carbs: 0,   fat: 0   },
    createdAt: new Date().toISOString(),
  },
];
