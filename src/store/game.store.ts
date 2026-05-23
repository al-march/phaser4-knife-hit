import { create } from 'zustand';

type GameState = {
  totalLevels: number;
  level: number;

  knifes: number;
  totalKnifes: number;

  startLevel: (level: number, totalKnives: number) => void;
  setTotalLevels: (count: number) => void;
  useKnife: () => void;
};

export const useGameStore = create<GameState>((set) => ({
  totalLevels: 0,
  level: 0,
  knifes: 0,
  totalKnifes: 0,

  startLevel: (level, totalKnifes) =>
    set({
      level,
      knifes: totalKnifes,
      totalKnifes: totalKnifes,
    }),

  useKnife: () =>
    set(state => ({
      knifes: Math.max(0, state.knifes - 1)
    })),

  setTotalLevels: (count: number) =>
    set({
      totalLevels: count
    })
}));