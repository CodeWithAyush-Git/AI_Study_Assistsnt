const backupStorageKeys = [
  "study-profile",
  "study-theme",
  "study-notifications",
  "ai-provider",
  "study-notes",
  "study-flashcards",
  "study-tasks",
  "quiz-history",
  "study-activity-dates",
  "latest-quiz-score",
  "today-study-minutes",
  "today-study-seconds"
];

function invalidBackup(message) {
  throw new Error(`Could not import backup: ${message}`);
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseStoredJson(key, value) {
  try {
    return JSON.parse(value);
  } catch (error) {
    if (error instanceof SyntaxError) {
      invalidBackup(`the ${key} entry is not valid JSON.`);
    }
    throw error;
  }
}

function isDateKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateStoredValue(key, rawValue) {
  if (rawValue === null) return;
  if (typeof rawValue !== "string") {
    invalidBackup(`the ${key} entry has an invalid format.`);
  }

  if (key === "study-theme") {
    if (!["light", "dark"].includes(rawValue)) invalidBackup("the theme is not supported.");
    return;
  }

  if (key === "study-notifications") {
    if (!["on", "off"].includes(rawValue)) invalidBackup("the notification setting is invalid.");
    return;
  }

  if (key === "ai-provider") {
    if (!["demo", "gemini", "openai"].includes(rawValue)) invalidBackup("the AI provider is not supported.");
    return;
  }

  if (["latest-quiz-score", "today-study-minutes", "today-study-seconds"].includes(key)) {
    const number = Number(rawValue);
    if (
      rawValue.trim() === "" ||
      !Number.isFinite(number) ||
      number < 0 ||
      (key === "latest-quiz-score" && number > 100)
    ) {
      invalidBackup(`the ${key} value is invalid.`);
    }
    return;
  }

  const value = parseStoredJson(key, rawValue);

  if (key === "study-profile") {
    if (
      !isRecord(value) ||
      typeof value.name !== "string" ||
      !Number.isFinite(value.goal) ||
      value.goal < 15 ||
      value.goal > 720 ||
      (value.avatar !== undefined && typeof value.avatar !== "string")
    ) {
      invalidBackup("the profile entry is invalid.");
    }
    return;
  }

  if (key === "study-notes") {
    if (
      !Array.isArray(value) ||
      value.some((note) =>
        !isRecord(note) ||
        typeof note.title !== "string" ||
        typeof note.content !== "string"
      )
    ) {
      invalidBackup("the notes entry is invalid.");
    }
    return;
  }

  if (key === "study-flashcards") {
    if (
      !Array.isArray(value) ||
      value.some((card) =>
        !isRecord(card) ||
        typeof card.front !== "string" ||
        typeof card.back !== "string"
      )
    ) {
      invalidBackup("the flashcards entry is invalid.");
    }
    return;
  }

  if (key === "study-tasks") {
    if (
      !Array.isArray(value) ||
      value.some((task) =>
        !isRecord(task) ||
        typeof task.text !== "string" ||
        typeof task.subject !== "string" ||
        typeof task.date !== "string" ||
        typeof task.done !== "boolean"
      )
    ) {
      invalidBackup("the study tasks entry is invalid.");
    }
    return;
  }

  if (key === "quiz-history") {
    if (
      !Array.isArray(value) ||
      value.some((quiz) =>
        !isRecord(quiz) ||
        !isDateKey(quiz.date) ||
        !Number.isFinite(quiz.score) ||
        quiz.score < 0 ||
        quiz.score > 100 ||
        !Number.isFinite(quiz.correct) ||
        !Number.isFinite(quiz.total) ||
        !Array.isArray(quiz.weakTopics) ||
        quiz.weakTopics.some((topic) => typeof topic !== "string")
      )
    ) {
      invalidBackup("the quiz history entry is invalid.");
    }
    return;
  }

  if (
    key === "study-activity-dates" &&
    (!Array.isArray(value) || value.some((date) => !isDateKey(date)))
  ) {
    invalidBackup("the study activity dates entry is invalid.");
  }
}

function validateBackup(text) {
  let backup;
  try {
    backup = JSON.parse(text);
  } catch (error) {
    if (error instanceof SyntaxError) {
      invalidBackup("the file is not valid JSON.");
    }
    throw error;
  }

  if (
    !isRecord(backup) ||
    backup.app !== "StudySpace" ||
    backup.version !== 1 ||
    typeof backup.exportedAt !== "string" ||
    !isRecord(backup.data)
  ) {
    invalidBackup("this file is not a supported StudySpace backup.");
  }

  const keys = Object.keys(backup.data);
  if (
    keys.length !== backupStorageKeys.length ||
    backupStorageKeys.some((key) => !Object.prototype.hasOwnProperty.call(backup.data, key))
  ) {
    invalidBackup("the backup is incomplete or contains unsupported entries.");
  }

  for (const key of backupStorageKeys) {
    validateStoredValue(key, backup.data[key]);
  }

  return backup.data;
}

export function createStudyBackup() {
  const data = Object.fromEntries(
    backupStorageKeys.map((key) => [key, localStorage.getItem(key)])
  );

  return {
    app: "StudySpace",
    version: 1,
    exportedAt: new Date().toISOString(),
    data
  };
}

export function restoreStudyBackup(text) {
  const data = validateBackup(text);
  const previousData = Object.fromEntries(
    backupStorageKeys.map((key) => [key, localStorage.getItem(key)])
  );

  try {
    for (const key of backupStorageKeys) {
      if (data[key] === null) localStorage.removeItem(key);
      else localStorage.setItem(key, data[key]);
    }
  } catch (error) {
    try {
      for (const key of backupStorageKeys) {
        localStorage.removeItem(key);
      }
      for (const [key, value] of Object.entries(previousData)) {
        if (value !== null) localStorage.setItem(key, value);
      }
    } catch (rollbackError) {
      if (!(rollbackError instanceof Error)) throw rollbackError;
      throw new Error(`Backup restore failed and rollback was incomplete: ${rollbackError.message}`);
    }

    if (!(error instanceof Error)) throw error;
    throw new Error(`Backup restore failed; your previous data was restored. ${error.message}`);
  }
}
