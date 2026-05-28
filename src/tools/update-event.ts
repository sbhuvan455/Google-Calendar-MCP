import { calendar_v3 } from "googleapis";

export const updateEventTool = {
  name: "update_event",
  description:
    "Update an existing calendar event. Only provided fields will be changed.",
  inputSchema: {
    type: "object",
    properties: {
      eventId: {
        type: "string",
        description: "The ID of the event to update.",
      },
      summary: {
        type: "string",
        description: "New title for the event.",
      },
      description: {
        type: "string",
        description: "New description for the event.",
      },
      startTime: {
        type: "string",
        description: "New start time in ISO string format.",
      },
      endTime: {
        type: "string",
        description: "New end time in ISO string format.",
      },
      createMeetLink: {
        type: "boolean",
        description:
          "Set to true to add a Google Meet link to the event.",
      },
    },
    required: ["eventId"],
  },
  handler: async (
    calendar: calendar_v3.Calendar,
    args: Record<string, unknown>,
  ) => {
    const { eventId, summary, description, startTime, endTime, createMeetLink } =
      args as any;

    const existing = await calendar.events.get({
      calendarId: "primary",
      eventId,
    });

    const requestBody: Record<string, unknown> = {
      ...existing.data,
      summary: summary ?? existing.data.summary,
      description: description ?? existing.data.description,
      start: startTime
        ? { dateTime: startTime }
        : existing.data.start,
      end: endTime
        ? { dateTime: endTime }
        : existing.data.end,
    };

    if (createMeetLink) {
      requestBody.conferenceData = {
        createRequest: {
          requestId: `meet-${Date.now()}`,
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      };
    }

    const response = await calendar.events.update({
      calendarId: "primary",
      eventId,
      conferenceDataVersion: createMeetLink ? 1 : 0,
      requestBody,
    });

    const updated = response.data;
    return {
      content: [
        {
          type: "text" as const,
          text: `Event updated successfully!\nTitle: ${updated.summary}\nLink: ${updated.htmlLink}\nMeet Link: ${updated.conferenceData?.entryPoints?.[0]?.uri || "None"}`,
        },
      ],
    };
  },
};
