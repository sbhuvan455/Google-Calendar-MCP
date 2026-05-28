import { calendar_v3, google } from "googleapis";

export const listEventsTool = {
  name: "list_events",
  description:
    "Fetch calendar events for a specific time range. Useful to check availability or see schedules.",
  inputSchema: {
    type: "object",
    properties: {
      timeMin: {
        type: "string",
        description:
          "ISO string format (e.g., 2026-05-24T00:00:00Z). Defaults to current time if omitted.",
      },
      timeMax: {
        type: "string",
        description:
          "ISO string format defining the upper boundary of the search window.",
      },
      maxResults: { type: "number", default: 10 },
    },
    required: ["timeMax"],
  },
  handler: async (
    calendar: calendar_v3.Calendar,
    args: Record<string, unknown>,
  ) => {
    const timeMin = (args.timeMin as string) || new Date().toISOString();
    const timeMax = args.timeMax as string;
    const maxResults = (args.maxResults as number) || 10;

    const response = await calendar.events.list({
      calendarId: "primary",
      timeMin,
      timeMax,
      maxResults,
      singleEvents: true,
      orderBy: "startTime",
    });

    const events = response.data.items || [];
    const cleanEvents = events.map((e) => ({
      id: e.id,
      summary: e.summary,
      start: e.start?.dateTime || e.start?.date,
      end: e.end?.dateTime || e.end?.date,
      meetLink: e.conferenceData?.entryPoints?.[0]?.uri || "None",
    }));

    return {
      content: [{ type: "text" as const, text: JSON.stringify(cleanEvents, null, 2) }],
    };
  },
};
