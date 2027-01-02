export const games = ["Class rocket", "Mystery picture", "Quick quiz"] as const;
export interface Round {
  id: string;
  game: typeof games[number];
  prompt: string;
  options: string[];
  total: number;
  count: number;
  revealed: boolean;
  correct?: number;
  answer?: number;
  roster?: string[];
  answered?: string[];
}
