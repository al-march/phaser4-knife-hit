export const StickKnifeResult = {
  // Нож воткнулся
  STICK: 'STICK',
  // Рекошет ножа
  RICOCHET: 'RICOCHET',
  // Взрыв цели
  EXPLODE: 'EXPLODE',
} as const;

export type StickKnifeResult = keyof typeof StickKnifeResult;