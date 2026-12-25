const http = require("node:http");
const nacl = require("tweetnacl");
const { InteractionType, InteractionResponseType } = require("discord-api-types/v10");

const PUBLIC_KEY = process.env.DISCORD_PUBLIC_KEY;
const PORT = Number(process.env.PORT || 3000);

function verifyDiscordSignature(rawBody, signature, timestamp) {
  if (!PUBLIC_KEY || !signature || !timestamp) return false;
  try {
    const sigBuf = Buffer.from(signature, "hex");
    const pubBuf = Buffer.from(PUBLIC_KEY, "hex");
    const msgBuf = Buffer.from(timestamp + rawBody, "utf8");
    return nacl.sign.detached.verify(msgBuf, sigBuf, pubBuf);
  } catch {
    return false;
  }
}

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method !== "POST" || req.url !== "/interactions") {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
    return;
  }

  const chunks = [];
  req.on("data", (chunk) => chunks.push(chunk));
  req.on("end", () => {
    const rawBody = Buffer.concat(chunks).toString("utf8");
    const signature = req.headers["x-signature-ed25519"];
    const timestamp = req.headers["x-signature-timestamp"];

    if (!verifyDiscordSignature(rawBody, signature, timestamp)) {
      res.writeHead(401, { "Content-Type": "text/plain" });
      res.end("Invalid request signature");
      return;
    }

    let interaction;
    try {
      interaction = JSON.parse(rawBody);
    } catch {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Invalid JSON" }));
      return;
    }

    if (interaction.type === InteractionType.Ping) {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ type: InteractionResponseType.Pong }));
      return;
    }

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        type: InteractionResponseType.ChannelMessageWithSource,
        data: {
          content: "Servidor de interacciones activo.",
          flags: 64
        }
      })
    );
  });
});

server.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
});
