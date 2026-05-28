import { calendar_v3 } from "googleapis";

export const listCalendarsTool = {
  name: "list_calendars",
  description: "List all calendars accessible by the authenticated user.",
  inputSchema: {
    type: "object",
    properties: {},
  },
  handler: async (
    calendar: calendar_v3.Calendar,
    _args: Record<string, unknown>,
  ) => {
    const response = await calendar.calendarList.list();

    const calendars = (response.data.items || []).map((c) => ({
      id: c.id,
      summary: c.summary,
      description: c.description,
      primary: c.primary || false,
      accessRole: c.accessRole,
      timeZone: c.timeZone,
      backgroundColor: c.backgroundColor,
      foregroundColor: c.foregroundColor,
    }));

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(calendars, null, 2),
        },
      ],
    };
  },
};
