import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { z } from "zod";
import { RawActionItemRow } from "~/types/action-item-types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function secondsToMinutes(seconds: number) {
  return Math.floor(seconds / 60);
}

export function formatDateToDayMonth(date: Date | string): string {
  if (typeof date === "string") {
    date = new Date(date);
  }
  const day = date.getDate();
  const month = date.toLocaleString("en-US", { month: "short" });
  const daySuffix = getDaySuffix(day);
  return `${month} ${day}${daySuffix}`;
}

function getDaySuffix(day: number): string {
  if (day >= 11 && day <= 13) {
    return "th";
  }
  switch (day % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}

export function getCompactDatetime(datetime: string | Date): string {
  const date = typeof datetime === "string" ? new Date(datetime) : datetime;
  const now = new Date();
  const diffInDays = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);

  if (diffInDays > 7) {
    const day = date.getDate();
    const month = date.toLocaleString("en-US", { month: "short" });
    const daySuffix = getDaySuffix(day);
    return `${month} ${day}${daySuffix}`;
  }

  const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const isAmericanTimeZone = userTimeZone.startsWith("America/");
  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: userTimeZone, // Use user's timezone
    hour12: isAmericanTimeZone, // Use 12-hour format if in an American timezone
  };
  return date.toLocaleString("en-GB", options).replace(",", "");
}

export function parseTable(
  tableStr: string
): z.infer<typeof RawActionItemRow>[] {
  if (tableStr.startsWith("No action items were detected.") || !tableStr) {
    return [];
  }

  let lines = tableStr.trim().split("\n");

  // Remove code block markers if present
  if (lines[0].startsWith("```")) {
    lines = lines.slice(1);
  }
  if (lines[lines.length - 1].startsWith("```")) {
    lines = lines.slice(0, -1);
  }

  const headerLine = lines[0];
  const headersRaw = headerLine
    .split("|")
    .map((h) => h.trim())
    .filter(Boolean);

  const headers = headersRaw.map((h) => {
    if (h === "Action Item" || h === "Action Items") return "content";
    if (h === "Assigned" || h === "Assigned To") return "assigned_to";
    if (h === "Due" || h === "Due Date") return "due_date";
    return h;
  });

  const dataLines = lines.slice(2); // Skip header and separator

  const results = [];

  for (const line of dataLines) {
    const parts = line
      .split("|")
      .map((p) => p.trim())
      .filter((_, i, arr) => i !== 0 && i !== arr.length - 1); // Remove first and last pipe artifacts

    if (parts.length !== headers.length) {
      console.warn(`Skipping malformed line: ${line}`);
      continue;
    }

    const rowObj = Object.fromEntries(headers.map((key, i) => [key, parts[i]]));
    let parsed;
    try {
      parsed = RawActionItemRow.parse(rowObj);
    } catch (error) {
      console.error(`Error parsing row: ${JSON.stringify(rowObj)}`, error);
      continue;
    }
    if (!parsed) {
      console.warn(`Invalid row: ${JSON.stringify(rowObj)}`);
      continue;
    } else {
      results.push(parsed);
    }
  }

  return results;
}
