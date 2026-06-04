import { Habit, HabitLog, UserProfile } from "../types";
import { subDays, format } from "date-fns";

export const initializeSeedData = () => {
  const hasData = localStorage.getItem("hf_onboarded") !== null;
  if (hasData) return;

  const habits: Habit[] = [
    {
      id: crypto.randomUUID(),
      name: "Drink 8 glasses of water",
      description: "Stay hydrated throughout the day",
      icon: "💧",
      color: "#3b82f6",
      category: "Health",
      frequency: "daily",
      targetDays: [],
      timesPerWeek: 7,
      timeOfDay: "morning",
      startDate: new Date().toISOString(),
      archived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      name: "Read for 20 minutes",
      description: "Read a non-fiction book",
      icon: "📖",
      color: "#84cc16",
      category: "Learning",
      frequency: "daily",
      targetDays: [],
      timesPerWeek: 7,
      timeOfDay: "evening",
      startDate: new Date().toISOString(),
      archived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      name: "Meditate 10 minutes",
      description: "Morning mindfulness session",
      icon: "🧘",
      color: "#a855f7",
      category: "Mindfulness",
      frequency: "daily",
      targetDays: [],
      timesPerWeek: 7,
      timeOfDay: "morning",
      startDate: new Date().toISOString(),
      archived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  const logs: HabitLog[] = [];
  const today = new Date();

  // Generate 14 days of logs with 60-100% completion
  for (let i = 0; i < 14; i++) {
    const logDate = format(subDays(today, i), "yyyy-MM-dd");
    
    habits.forEach((habit) => {
      // 80% chance of being done, 10% skipped, 10% failed
      const rand = Math.random();
      let status: "done" | "skipped" | "failed" = "done";
      if (rand > 0.9) status = "failed";
      else if (rand > 0.8) status = "skipped";

      logs.push({
        id: crypto.randomUUID(),
        habitId: habit.id,
        date: logDate,
        status,
        loggedAt: new Date().toISOString(),
      });
    });
  }

  const user: UserProfile = {
    name: "Jaskirat",
    avatar: "🧑",
    theme: "dark",
    weekStartsOn: "monday",
    joinedAt: new Date().toISOString(),
    earnedBadges: [],
    xp: 0,
    level: 1,
  };

  localStorage.setItem("hf_habits", JSON.stringify(habits));
  localStorage.setItem("hf_logs", JSON.stringify(logs));
  localStorage.setItem("hf_user", JSON.stringify(user));
  // Notice we DONT set hf_onboarded to true here, we let the UI do it so they see the flow,
  // OR we set it to true so they skip it. The PRD says "Preload 3 sample habits with 14 days of seed log data" on first launch.
  // We'll set it false, but let's actually just set it to 'false' so Onboarding still shows, but data is there.
  localStorage.setItem("hf_onboarded", "false");
};
