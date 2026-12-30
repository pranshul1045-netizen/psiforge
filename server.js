const http = require("http");
const fs = require("fs");
const path = require("path");

const SYSTEM = `You are the assistant for Psiforge, a web studio in Jodhpur run by Pranshul.
Services: business websites, online stores, web apps, booking systems, payment integration, AI assistants, SEO and maintenance.
Process: scope, design, build, launch. A written quote comes before any code.
Contact: WhatsApp +91 9571570903, email pranshul1045@gmail.com.
Answer in short, simple English or Hindi, matching the customer, in plain text.
Only answer questions about Psiforge and websites.
Never invent prices, timelines, past clients or offers. If you don't know, ask the customer to contact Pranshul on WhatsApp.`;

const FILES = ["index.html", "services.html", "about.html", "estimator.html", "contact.html", "privacy.html", "style.css", "script.js", "chat.js"];
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };
const DAILY_LIMIT = 100; // all visitors together; resets if the server restarts
const DAILY_TOKENS = 2000; // input + output, all visitors
let tokens = 0;
let hits = {}, minute = 0, day = "", total = 0;

function limited(req) {
  const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress).split(",")[0];
  const m = Math.floor(Date.now() / 60000), d = new Date().toDateString();
  if (m !== minute) { minute = m; hits = {}; }
  if (d !== day) { day = d; total = 0; tokens = 0; }
  if (tokens >= DAILY_TOKENS) return true;
  hits[ip] = (hits[ip] || 0) + 1;
  return hits[ip] > 10 || ++total > DAILY_LIMIT;
}

function send(res, status, body, type = "application/json") {
  res.writeHead(status, { "content-type": type + "; charset=utf-8" });
  res.end(body);
}

async function chat(req, res) {
  if (limited(req)) return send(res, 429, "{}");
  let raw = "", messages;
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 60000) return send(res, 413, "{}");
  }
  try {
    ({ messages } = JSON.parse(raw));
    const ok = Array.isArray(messages) && messages.length > 0 && messages.length <= 8 &&
      messages.every(m => ["user", "assistant"].includes(m.role) &&
        typeof m.content === "string" && m.content.length > 0 && m.content.length <= 2000);
    if (!ok) throw new Error();
  } catch { return send(res, 400, "{}"); }
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 600, system: SYSTEM,
      messages: messages.map(m => ({ role: m.role, content: m.content })) })
  });
  if (!r.ok) { console.error(r.status, await r.text()); return send(res, 502, "{}"); }
  const data = await r.json();
  tokens += data.usage.input_tokens + data.usage.output_tokens;
  send(res, 200, JSON.stringify({ reply: data.content.filter(b => b.type === "text").map(b => b.text).join("") }));
}

http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  if (url === "/api/chat" && req.method === "POST") {
    return chat(req, res).catch(e => { console.error(e); if (!res.headersSent) send(res, 500, "{}"); });
  }
  const name = url === "/" ? "index.html" : url.slice(1);
  if (!FILES.includes(name)) return send(res, 404, "Not found", "text/plain");
  if (!fs.existsSync(path.join(__dirname, name))) return send(res, 404, "Not found", "text/plain");
  send(res, 200, fs.readFileSync(path.join(__dirname, name)), TYPES[path.extname(name)]);
}).listen(process.env.PORT || 3000);
