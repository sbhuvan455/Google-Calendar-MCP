import { calendar_v3 } from "googleapis";

export const deleteEventTool = {
  name: "delete_event",
  description: "Delete an event from the primary calendar by its event ID.",
  inputSchema: {
    type: "object",
    properties: {
      eventId: {
        type: "string",
        description: "The ID of the event to delete.",
      },
    },
    required: ["eventId"],
  },
  handler: async (
    calendar: calendar_v3.Calendar,
    args: Record<string, unknown>,
  ) => {
    const eventId = args.eventId as string;

    await calendar.events.delete({
      calendarId: "primary",
      eventId,
    });

    return {
      content: [
        {
          type: "text" as const,
          text: `Event ${eventId} deleted successfully.`,
        },
      ],
    };
  },
};
