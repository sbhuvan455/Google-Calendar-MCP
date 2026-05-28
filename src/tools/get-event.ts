import { calendar_v3 } from "googleapis";

export const getEventTool = {
  name: "get_event",
  description: "Get detailed information about a specific event by its ID.",
  inputSchema: {
    type: "object",
    properties: {
      eventId: {
        type: "string",
        description: "The ID of the event to retrieve.",
      },
    },
    required: ["eventId"],
  },
  handler: async (
    calendar: calendar_v3.Calendar,
    args: Record<string, unknown>,
  ) => {
    const eventId = args.eventId as string;

    const response = await calendar.events.get({
      calendarId: "primary",
      eventId,
    });

    const e = response.data;
    const event = {
      id: e.id,
      summary: e.summary,
      description: e.description,
      start: e.start?.dateTime || e.start?.date,
      end: e.end?.dateTime || e.end?.date,
      location: e.location,
      status: e.status,
      htmlLink: e.htmlLink,
      meetLink: e.conferenceData?.entryPoints?.[0]?.uri || "None",
      attendees: e.attendees?.map((a) => ({
        email: a.email,
        displayName: a.displayName,
        responseStatus: a.responseStatus,
      })),
      creator: e.creator?.email,
      organizer: e.organizer?.email,
      recurrence: e.recurrence,
      reminders: e.reminders?.overrides,
    };

    return {
      content: [
        { type: "text" as const, text: JSON.stringify(event, null, 2) },
      ],
    };
  },
};
