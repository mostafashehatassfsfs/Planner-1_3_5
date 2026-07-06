import { DailyPlan } from '../types';

/**
 * Creates a blank plan template for a specific date.
 */
export const getBlankPlan = (date: string): DailyPlan => ({
  date,
  notes: '',
  mainTask: { text: '', completed: false },
  importantTasks: [
    { text: '', completed: false },
    { text: '', completed: false },
    { text: '', completed: false },
  ],
  smallTasks: [
    { text: '', completed: false },
    { text: '', completed: false },
    { text: '', completed: false },
    { text: '', completed: false },
    { text: '', completed: false },
  ],
});

/**
 * Fetches the daily plan for a given user and date from LocalStorage.
 * If no plan exists, returns a blank plan.
 */
export async function fetchDailyPlan(userId: string | undefined, date: string): Promise<DailyPlan> {
  const key = `135_planner_plan_${date}`;
  const dataStr = localStorage.getItem(key);
  if (dataStr) {
    try {
      const data = JSON.parse(dataStr);
      // Ensure the arrays are fully populated to prevent runtime errors if schema drifted
      const mainTask = data.mainTask || { text: '', completed: false };
      const importantTasks = data.importantTasks || [];
      while (importantTasks.length < 3) {
        importantTasks.push({ text: '', completed: false });
      }
      const smallTasks = data.smallTasks || [];
      while (smallTasks.length < 5) {
        smallTasks.push({ text: '', completed: false });
      }

      return {
        date,
        notes: data.notes || '',
        mainTask,
        importantTasks: importantTasks.slice(0, 3),
        smallTasks: smallTasks.slice(0, 5),
        updatedAt: data.updatedAt,
      };
    } catch (e) {
      console.error('Error parsing local plan:', e);
      return getBlankPlan(date);
    }
  } else {
    // Look in legacy local storage keys if any
    return getBlankPlan(date);
  }
}

/**
 * Saves or updates a daily plan in LocalStorage.
 */
export async function saveDailyPlan(userId: string | undefined, plan: DailyPlan): Promise<void> {
  const key = `135_planner_plan_${plan.date}`;
  const updatedPlan = {
    ...plan,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(key, JSON.stringify(updatedPlan));
}
