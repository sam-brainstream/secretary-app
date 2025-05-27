import { z } from "zod";
import {
  Table,
  TableBody,
  TableCaption,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

import { useQuery } from "@tanstack/react-query";
import { Filter, RefreshCw, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { Input } from "~/components/ui/input";
import { cn } from "~/lib/utils";
import { getUserActionItems } from "~/services/backend/action-item-service";
import { useAuth } from "~/stores/use-auth";
import { ActionItem, ActionItemStatus } from "~/types/action-item-types";
import ActionItemRow from "../voice-notes/details/action-items/action-item-row";

interface ActionItemsTableProps {
  items?: z.infer<typeof ActionItem>[];
  compact?: boolean;
  setRowContent: React.Dispatch<React.SetStateAction<string>>;
  className?: string;
}

export default function ActionItemsTable({
  items: propItems = [],
  compact = false,
  setRowContent,
  className,
}: ActionItemsTableProps) {
  const { userId, accessToken } = useAuth();
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data: fetchedItems = [] as z.infer<typeof ActionItem>[],
    error,
    isLoading,
    refetch,
    isFetching,
  } = useQuery({
    queryFn: async () => getUserActionItems(userId || "", accessToken),
    queryKey: ["actionItems", userId, accessToken],
    enabled: !!accessToken && !!userId,
    refetchOnWindowFocus: true,
  });

  const allItems = compact ? propItems : fetchedItems;

  // Helper function to check if a search term matches a date
  const isDateMatch = (
    searchTerm: string,
    dateToCheck: Date | string | undefined
  ): boolean => {
    if (!dateToCheck) return false;

    const date = new Date(dateToCheck);
    if (isNaN(date.getTime())) return false;

    // Convert the date to various string formats for matching
    const month = date.toLocaleString("en-US", { month: "long" }); // e.g., "May"
    const shortMonth = date.toLocaleString("en-US", { month: "short" }); // e.g., "May"
    const day = date.getDate();
    const year = date.getFullYear();
    const daySuffix = getDaySuffix(day);

    // Format that matches the app's date display format
    const appFormat = `${shortMonth} ${day}${daySuffix}`; // e.g., "May 18th"

    const searchTermLower = searchTerm.toLowerCase().trim();

    // Check for specific day number in search term
    const dayNumberMatch = searchTermLower.match(/\b(\d{1,2})(st|nd|rd|th)?\b/);

    // Check for month name - using a more flexible approach for partial matches
    const monthPatterns = {
      jan: "january",
      feb: "february",
      mar: "march",
      apr: "april",
      may: "may",
      jun: "june",
      jul: "july",
      aug: "august",
      sep: "september",
      oct: "october",
      nov: "november",
      dec: "december",
    };

    // Check if search term contains any part of a month name
    let matchedMonth = null;
    for (const [shortName, fullName] of Object.entries(monthPatterns)) {
      if (
        searchTermLower.includes(shortName) ||
        (shortName.length >= 2 &&
          searchTermLower.includes(shortName.substring(0, 2))) ||
        searchTermLower.includes(fullName)
      ) {
        matchedMonth = shortName;
        break;
      }
    }

    // If search has both month and day, they must match exactly
    if (dayNumberMatch && matchedMonth) {
      const searchDay = parseInt(dayNumberMatch[1]);
      const currentMonth = date.getMonth();
      const monthIndex = [
        "jan",
        "feb",
        "mar",
        "apr",
        "may",
        "jun",
        "jul",
        "aug",
        "sep",
        "oct",
        "nov",
        "dec",
      ].indexOf(matchedMonth);

      return monthIndex === currentMonth && searchDay === day;
    }

    // If only searching for a month, return true if month matches
    if (matchedMonth && !dayNumberMatch) {
      const currentMonth = date.getMonth();
      const monthIndex = [
        "jan",
        "feb",
        "mar",
        "apr",
        "may",
        "jun",
        "jul",
        "aug",
        "sep",
        "oct",
        "nov",
        "dec",
      ].indexOf(matchedMonth);

      return monthIndex === currentMonth;
    }

    // If only searching for a day number, match that specific day
    if (dayNumberMatch && !matchedMonth) {
      const searchDay = parseInt(dayNumberMatch[1]);
      return searchDay === day;
    }

    // Create different date format strings to match against
    const formats = [
      appFormat, // "May 18th" - app's format
      `${month} ${day}`, // "May 18"
      `${month} ${day}${daySuffix}`, // "May 18th"
      `${shortMonth} ${day}`, // "May 18"
      `${month} ${day}, ${year}`, // "May 18, 2025"
      `${day} ${month}`, // "18 May"
      `${day}${daySuffix} ${month}`, // "18th May"
      `${day}/${date.getMonth() + 1}`, // "18/5"
      `${date.getMonth() + 1}/${day}`, // "5/18"
    ];

    // For other cases, check for exact format matches
    return formats.some((format) => {
      const formatLower = format.toLowerCase();
      return formatLower === searchTermLower;
    });
  };

  // Helper function to get day suffix (matches the one in utils.ts)
  const getDaySuffix = (day: number): string => {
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
  };

  // Apply filters
  const filteredItems = allItems.filter((item) => {
    // Apply status filter
    if (filterStatus && item.status !== filterStatus) {
      return false;
    }

    // Apply search filter (case insensitive)
    if (searchTerm) {
      const searchTermLower = searchTerm.toLowerCase();
      const contentMatch = item.content.toLowerCase().includes(searchTermLower);
      const assignedMatch = item.assigned_to
        ?.toLowerCase()
        .includes(searchTermLower);
      const dateMatch = isDateMatch(searchTermLower, item.due_date);

      // Return false if none of the fields match the search term
      if (!contentMatch && !assignedMatch && !dateMatch) {
        return false;
      }
    }

    return true;
  });

  const headers = compact
    ? ["Task", "Due", "Assigned", "Status"]
    : ["Task", "Due", "Assigned", "Status", "Note", "Date"];

  useEffect(() => {
    refetch();
  }, []);

  // Count items by status
  const statusCounts = allItems.reduce((acc, item) => {
    const status = item.status as string;
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div
      className={cn(
        "border bg-white",
        compact
          ? "border-0 rounded-md shadow-sm"
          : "border-b-0 border-l-0 border-r-0",
        className
      )}
    >
      {/* Header with toggle and controls */}
      <div
        className={cn(
          "flex items-center border-b",
          compact ? "justify-between p-2" : "justify-end p-4"
        )}
      >
        <div className="flex items-center justify-evenly gap-2">
          {!compact && (
            <div className="relative w-64">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search tasks, people, dates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8"
                />
              </div>
            </div>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={cn("gap-1", compact && "h-7 px-2 text-xs")}
              >
                <Filter className={cn(compact ? "h-3 w-3" : "h-4 w-4")} />
                {filterStatus ? (
                  <span>{compact ? "" : "Filtered"}</span>
                ) : (
                  <span>{compact ? "" : "Filter"}</span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={() => setFilterStatus(null)}
                  className={cn(
                    "cursor-pointer",
                    !filterStatus && "bg-gray-100"
                  )}
                >
                  <span>All</span>
                  <Badge variant="outline" className="ml-auto">
                    {allItems.length}
                  </Badge>
                </DropdownMenuItem>
                {Object.entries(ActionItemStatus.enum).map(([key, value]) => (
                  <DropdownMenuItem
                    key={value}
                    onClick={() => setFilterStatus(value)}
                    className={cn(
                      "cursor-pointer",
                      filterStatus === value && "bg-gray-100"
                    )}
                  >
                    <span className="capitalize">
                      {value.replace("_", " ")}
                    </span>
                    <Badge variant="outline" className="ml-auto">
                      {statusCounts[value] || 0}
                    </Badge>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className={cn(compact ? "p-1.5" : "p-2")}
          >
            <RefreshCw
              className={cn(
                compact ? "h-3.5 w-3.5" : "h-4 w-4",
                isFetching && "animate-spin"
              )}
            />
          </Button>
        </div>
      </div>

      {/* Table content with animation */}
      <div className="overflow-hidden max-h-[2000px] opacity-100">
        <div>
          <Table>
            <TableCaption>
              {filteredItems.length === 0 && !isLoading && (
                <div className="py-8 text-center text-gray-500">
                  {searchTerm || filterStatus
                    ? "No matching action items found. Try adjusting your filters."
                    : "No action items yet. Create one to get started."}
                </div>
              )}
              {isLoading && (
                <div className="py-8 text-center text-gray-500">
                  Loading action items...
                </div>
              )}
            </TableCaption>
            {filteredItems.length > 0 && (
              <>
                <TableHeader>
                  <TableRow>
                    <TableHead
                      className={cn(compact ? "w-[60px] p-2" : "w-[75px] p-3")}
                    ></TableHead>
                    {headers.map((header) => (
                      <TableHead
                        key={header}
                        className={cn(
                          "font-medium text-gray-700",
                          compact ? "p-2 text-sm" : "p-3",
                          header === "Task"
                            ? compact
                              ? "w-[35%]"
                              : "w-[25%]"
                            : "",
                          header === "Due"
                            ? compact
                              ? "w-[20%]"
                              : "w-[15%]"
                            : "",
                          header === "Assigned"
                            ? compact
                              ? "w-[20%]"
                              : "w-[15%]"
                            : "",
                          header === "Status"
                            ? compact
                              ? "w-[15%]"
                              : "w-[10%]"
                            : "",
                          header === "Note" ? "w-[15%]" : "",
                          header === "Date" ? "w-[10%]" : ""
                        )}
                      >
                        {header}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.map((item) => (
                    <ActionItemRow
                      key={item.id}
                      actionItem={item}
                      compact={compact}
                      setRowContent={setRowContent}
                    />
                  ))}
                </TableBody>
              </>
            )}
          </Table>
        </div>
      </div>
    </div>
  );
}
