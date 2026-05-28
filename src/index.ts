import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { google } from "googleapis";
import { getCalendarAuthClient } from "./auth.js";
import { tools } from "./tools/index.js";

const server = new Server(
  {
    name: "google-calendar-mcp",
    version: "1.0.0",
  },
  {
    capabilities: { tools: {} },
  },
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: tools.map((t) => ({
      name: t.name,
      description: t.description,
      inputSchema: t.inputSchema,
    })),
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const auth = await getCalendarAuthClient();
  const calendar = google.calendar({ version: "v3", auth });
  const { name, arguments: args } = request.params;

  const tool = tools.find((t) => t.name === name);
  if (!tool) {
    return {
      isError: true,
      content: [{ type: "text", text: `Unknown tool: ${name}` }],
    };
  }

  try {
    return await tool.handler(calendar, (args as Record<string, unknown>) ?? {});
  } catch (error: any) {
    return {
      isError: true,
      content: [{ type: "text", text: `Calendar API Error: ${error.message}` }],
    };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("Google Calendar MCP Server running on stdio transport.");
