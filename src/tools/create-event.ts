import { calendar_v3 } from "googleapis";

export const createEventTool = {
  name: "create_event",
  description:
    "Create a new event on the primary calendar. Can optionally auto-generate a Google Meet video conference room.",
  inputSchema: {
    type: "object",
    properties: {
      summary: {
        type: "string",
        description: "The title of the meeting or event.",
      },
      description: {
        type: "string",
        description: "Detailed description of the meeting.",
      },
      startTime: {
        type: "string",
        description: "ISO string format for starting time.",
      },
      endTime: {
        type: "string",
        description: "ISO string format for ending time.",
      },
      createMeetLink: {
        type: "boolean",
        description:
          "Set to true if you want to attach a Google Meet link to this event.",
      },
    },
    required: ["summary", "startTime", "endTime"],
  },
  handler: async (
    calendar: calendar_v3.Calendar,
    args: Record<string, unknown>,
  ) => {
    const { summary, description, startTime, endTime, createMeetLink } = args as any;

    const requestBody: Record<string, unknown> = {
      summary,
      description,
      start: { dateTime: startTime },
      end: { dateTime: endTime },
    };

    if (createMeetLink) {
      requestBody.conferenceData = {
        createRequest: {
          requestId: `meet-${Date.now()}`,
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      };
    }

    const response = await calendar.events.insert({
      calendarId: "primary",
      conferenceDataVersion: createMeetLink ? 1 : 0,
      requestBody,
    });

    const created = response.data;
    return {
      content: [
        {
          type: "text" as const,
          text: `Event successfully created!\nTitle: ${created.summary}\nLink: ${created.htmlLink}\nMeet Link: ${created.conferenceData?.entryPoints?.[0]?.uri || "None"}`,
        },
      ],
    };
  },
};
