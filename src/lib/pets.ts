export const PET_TYPES = {
  dragon: { name: "Dragon", stages: ["🥚", "🦎", "🐉"], color: "emerald" },
  robot: { name: "Robot", stages: ["⚙️", "🤖", "🦾"], color: "blue" },
  alien: { name: "Alien", stages: ["☄️", "👽", "🛸"], color: "purple" }
};

// Shop items
export const SHOP_ITEMS = [
  { id: "hat_cap", name: "Cool Cap", icon: "🧢", price: 50, type: "hat" },
  { id: "hat_top", name: "Top Hat", icon: "🎩", price: 100, type: "hat" },
  { id: "hat_crown", name: "Crown", icon: "👑", price: 300, type: "hat" },
  { id: "env_space", name: "Space BG", icon: "🌌", price: 200, type: "env" },
  { id: "env_forest", name: "Forest BG", icon: "🌲", price: 200, type: "env" },
];

export function petLevel(xp: number) {
  return xp >= 1500 ? 3 : xp >= 500 ? 2 : 1;
}
