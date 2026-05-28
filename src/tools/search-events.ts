import { calendar_v3 } from "googleapis";

export const searchEventsTool = {
  name: "search_events",
  description:
    "Search for events across all calendars using a free-text query. Searches titles, descriptions, and attendees.",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Free-text search query (e.g., 'meeting', 'doctor').",
      },
      maxResults: {
        type: "number",
        default: 10,
        description: "Maximum number of results to return.",
      },
      timeMin: {
        type: "string",
        description:
          "ISO string for the earliest time to search from. Defaults to current time.",
      },
    },
    required: ["query"],
  },
  handler: async (
    calendar: calendar_v3.Calendar,
    args: Record<string, unknown>,
  ) => {
    const query = args.query as string;
    const maxResults = (args.maxResults as number) || 10;
    const timeMin =
      (args.timeMin as string) || new Date().toISOString();

    const response = await calendar.events.list({
      calendarId: "primary",
      q: query,
      maxResults,
      timeMin,
      singleEvents: true,
      orderBy: "startTime",
    });

    const events = (response.data.items || []).map((e) => ({
      id: e.id,
      summary: e.summary,
      start: e.start?.dateTime || e.start?.date,
      end: e.end?.dateTime || e.end?.date,
      meetLink: e.conferenceData?.entryPoints?.[0]?.uri || "None",
    }));

    return {
      content: [
        { type: "text" as const, text: JSON.stringify(events, null, 2) },
      ],
    };
  },
};
