import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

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
