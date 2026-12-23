import { z } from "zod";

export const ranges = {
  delay: ["Задержка запуска", 0, 1000, 50, "мс", 0],
  collapseMs: ["Длительность сжатия", 200, 1600, 20, "мс", 560],
  expandMs: ["Длительность раскрытия", 200, 1600, 20, "мс", 560],
  compactTab: ["Компактный таб", 36, 62, 1, "px", 44],
  tabHeight: ["Компактный таб", 28, 54, 1, "px", 36],
  compactSlot: ["Ширина слота", 36, 64, 1, "px", 44],
  compactFab: ["Компактный FAB", 28, 62, 1, "px", 36],
  gap: ["Зазор в доке", 0, 20, 1, "px", 8],
  buttonHeight: ["Высота кнопок", 36, 62, 1, "px", 56],
  tabbarScale: ["Сжатие таббара", 0, 80, 1, "%", 0],
  hideExtra: ["Запас уезда таббара", 0, 80, 1, "px", 32],
  exitExtra: ["Запас уезда островка", 24, 160, 1, "px", 48],
  moreSize: ["Размер троеточия", 40, 64, 1, "px", 56],
  progress: ["Прогресс", 0, 100, 1, "%", 50],
} as const;
export type Parameter = keyof typeof ranges;
const fields = Object.fromEntries(Object.entries(ranges).map(([name, [, min, max,,, initial]]) =>
  [name, z.number().min(min).max(max).default(initial)])) as Record<Parameter, z.ZodDefault<z.ZodNumber>>;
export const animationSchema = z.object({
  ...fields, locked: z.boolean().default(false), expandAtEnd: z.boolean().default(false),
});
export type AnimationSettings = z.infer<typeof animationSchema>;
export const defaultMotion = animationSchema.parse({});
