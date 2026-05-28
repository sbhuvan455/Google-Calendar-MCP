import { calendar_v3 } from "googleapis";
import { listEventsTool } from "./list-events.js";
import { createEventTool } from "./create-event.js";
import { updateEventTool } from "./update-event.js";
import { deleteEventTool } from "./delete-event.js";
import { getEventTool } from "./get-event.js";
import { listCalendarsTool } from "./list-calendars.js";
import { searchEventsTool } from "./search-events.js";
import { quickAddEventTool } from "./quick-add-event.js";

export interface Tool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  handler: (
    calendar: calendar_v3.Calendar,
    args: Record<string, unknown>,
  ) => Promise<{
    content: { type: "text"; text: string }[];
    isError?: boolean;
  }>;
}

export const tools: Tool[] = [
  listEventsTool,
  createEventTool,
  updateEventTool,
  deleteEventTool,
  getEventTool,
  listCalendarsTool,
  searchEventsTool,
  quickAddEventTool,
];
