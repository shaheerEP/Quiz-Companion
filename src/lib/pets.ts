export const PET_TYPES = {
  dragon: { name: "Dragon", stages: ["🥚", "🦎", "🐉"], color: "emerald" },
  robot: { name: "Robot", stages: ["⚙️", "🤖", "🦾"], color: "blue" },
  alien: { name: "Alien", stages: ["☄️", "👽", "🛸"], color: "purple" }
};

// Shop items
export const SHOP_ITEMS = [
  { id: "hat_scarf", name: "Sunset scarf", icon: "🧣", price: 25, type: "hat" },
  { id: "env_beach", name: "Beach", icon: "🏝️", price: 125, type: "env" },
  { id: "hat_cap", name: "Cool Cap", icon: "🧢", price: 50, type: "hat" },
  { id: "hat_top", name: "Top Hat", icon: "🎩", price: 100, type: "hat" },
  { id: "hat_crown", name: "Crown", icon: "👑", price: 300, type: "hat" },
  { id: "env_space", name: "Space BG", icon: "🌌", price: 200, type: "env" },
  { id: "env_forest", name: "Forest BG", icon: "🌲", price: 200, type: "env" },
];

export const LEVELS = [0, 500, 1500, 2200, 3000, 4000, 5200, 6500, 8000, 10000];

export function petLevel(xp: number) {
  return Math.max(1, LEVELS.filter(min => xp >= min).length);
}
