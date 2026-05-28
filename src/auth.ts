import { google } from "googleapis";
import * as fs from "fs/promises";
import * as path from "path";
import * as http from "http";
import { URL } from "url";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..");

const CREDENTIALS_PATH = path.join(PROJECT_ROOT, "credentials.json");
const TOKEN_PATH = path.join(PROJECT_ROOT, "calendar-token.json");

// Scope for full calendar read/write access
const SCOPES = ["https://www.googleapis.com/auth/calendar"];

import { OAuth2Client } from "google-auth-library";

export async function getCalendarAuthClient(): Promise<OAuth2Client> {
  const credentialsFile = await fs.readFile(CREDENTIALS_PATH, "utf-8");
  const credentials = JSON.parse(credentialsFile);
  const { client_secret, client_id, redirect_uris } = credentials.installed;

  // Using port 3001 specifically for calendar setup to avoid port clashing
  const redirectUri = "http://localhost:3000";
  const oauth2Client = new google.auth.OAuth2(
    client_id,
    client_secret,
    redirectUri,
  );

  try {
    const tokenFile = await fs.readFile(TOKEN_PATH, "utf-8");
    const tokens = JSON.parse(tokenFile);
    oauth2Client.setCredentials(tokens);

    oauth2Client.on("tokens", async (newTokens) => {
      if (newTokens.refresh_token) {
        const currentTokens = JSON.parse(
          await fs.readFile(TOKEN_PATH, "utf-8"),
        );
        await fs.writeFile(
          TOKEN_PATH,
          JSON.stringify({ ...currentTokens, ...newTokens }),
        );
      }
    });

    return oauth2Client;
  } catch (error) {
    return await runCalendarAuthFlow(oauth2Client);
  }
}

async function runCalendarAuthFlow(
  oauth2Client: OAuth2Client,
): Promise<OAuth2Client> {
  return new Promise<OAuth2Client>((resolve, reject) => {
    const authUrl = oauth2Client.generateAuthUrl({
      access_type: "offline",
      scope: SCOPES,
      prompt: "consent",
    });

    const server = http.createServer(async (req, res) => {
      try {
        if (!req.url) return;
        const urlParams = new URL(req.url, "http://localhost:3001");
        const code = urlParams.searchParams.get("code");

        if (code) {
          const { tokens } = await oauth2Client.getToken(code);
          oauth2Client.setCredentials(tokens);
          await fs.writeFile(TOKEN_PATH, JSON.stringify(tokens, null, 2));

          res.writeHead(200, { "Content-Type": "text/html" });
          res.end(
            "<h1>Calendar Authorization Successful!</h1><p>You can close this tab now.</p>",
          );
          server.close();
          resolve(oauth2Client);
        }
      } catch (err) {
        res.writeHead(500);
        res.end("Authentication failed");
        server.close();
        reject(err);
      }
    });

    server.listen(3001, () => {
      console.error("============= GOOGLE CALENDAR OAUTH SETUP =============");
      console.error(
        "Please open this URL in your browser to authorize calendar access:\n",
      );
      console.error(authUrl);
    });
  });
}
