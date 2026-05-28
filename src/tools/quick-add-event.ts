import { calendar_v3 } from "googleapis";

export const quickAddEventTool = {
  name: "quick_add_event",
  description:
    "Quickly create an event using natural language text (e.g., 'Lunch with John at 1pm tomorrow'). Google Calendar parses the text to set the title, date, and time automatically.",
  inputSchema: {
    type: "object",
    properties: {
      text: {
        type: "string",
        description:
          "Natural language description of the event (e.g., 'Standup at 9:30am every weekday').",
      },
    },
    required: ["text"],
  },
  handler: async (
    calendar: calendar_v3.Calendar,
    args: Record<string, unknown>,
  ) => {
    const text = args.text as string;

    const response = await calendar.events.quickAdd({
      calendarId: "primary",
      text,
    });

    const created = response.data;
    return {
      content: [
        {
          type: "text" as const,
          text: `Event created!\nTitle: ${created.summary}\nStart: ${created.start?.dateTime || created.start?.date}\nEnd: ${created.end?.dateTime || created.end?.date}\nLink: ${created.htmlLink}`,
        },
      ],
    };
  },
};
