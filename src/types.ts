export interface Task {
  text: string;
  completed: boolean;
}

export interface DailyPlan {
  id?: string;
  date: string; // "YYYY-MM-DD"
  notes: string;
  mainTask: Task;
  importantTasks: Task[]; // size 3
  smallTasks: Task[]; // size 5
  updatedAt?: string;
}

export interface GmailMessage {
  id: string;
  sender: string;
  subject: string;
  snippet: string;
  date: string;
}

export interface CalendarEvent {
  id: string;
  summary: string;
  start: string; // e.g. "10:00 AM" or "All Day"
  end?: string;
  allDay: boolean;
}
