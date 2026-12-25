const activityStorageKey = "study-activity-dates";

export function recordStudyActivity() {
  const today = new Date().toISOString().slice(0, 10);
  const storedDates = localStorage.getItem(activityStorageKey);
  const dates = storedDates ? JSON.parse(storedDates) : [];

  if (
    !Array.isArray(dates) ||
    dates.some((date) => typeof date !== "string")
  ) {
    throw new Error("Saved study activity data is invalid.");
  }

  if (!dates.includes(today)) {
    const updatedDates = [...new Set([...dates, today])].sort().slice(-365);
    localStorage.setItem(activityStorageKey, JSON.stringify(updatedDates));
  }

  return today;
}
