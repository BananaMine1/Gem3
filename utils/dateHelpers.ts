import { differenceInDays, isSameDay as dateFnsIsSameDay } from "date-fns";
import { Task } from "@/types";

export function calculateCurrentDay(startDate: string): number {
  const start = new Date(startDate);
  const today = new Date();
  const daysDifference = differenceInDays(today, start);
  return Math.max(1, daysDifference + 1);
}

export function isSameDay(date1: string, date2: string): boolean {
  return dateFnsIsSameDay(new Date(date1), new Date(date2));
}

export function shouldRotateTasks(lastCheckIn?: string): boolean {
  if (!lastCheckIn) return true;
  const today = new Date();
  const lastCheck = new Date(lastCheckIn);
  return !dateFnsIsSameDay(today, lastCheck);
}

export function getTasksForDay(allTasks: Task[], dayNumber: number): Task[] {
  const rotationDay = (dayNumber - 1) % 5;
  return allTasks.filter((task) => {
    if (!task.rotation) return true;
    return task.rotation === rotationDay;
  });
}
