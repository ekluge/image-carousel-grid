import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL(".", import.meta.url));
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png" };
const port = Number(process.env.PORT ?? 3005);

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, "http://localhost");
    const pathname = decodeURIComponent(url.pathname);
    const file = path.resolve(root, `.${pathname === "/" ? "/index.html" : pathname}`);
    const relative = path.relative(root, file);
    if (relative.startsWith("..") || path.isAbsolute(relative) ||
        !["index.html", "styles.css", "app.js", "model.js"].includes(relative) && !relative.startsWith(`images${path.sep}`)) {
      response.writeHead(404).end("Not found");
      return;
    }
    const body = await readFile(file);
    response.writeHead(200, {
      "Content-Type": `${types[path.extname(file)] ?? "application/octet-stream"}`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }).end(body);
  } catch (error) {
    if (error.code === "ENOENT") {
      response.writeHead(404).end("Not found");
    } else if (error instanceof URIError) {
      response.writeHead(400).end("Invalid URL");
    } else {
      console.error("Request failed:", error);
      response.writeHead(500).end("Unable to load this resource");
    }
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`Image carousel/grid: http://localhost:${port}`);
}).on("error", (error) => {
  console.error("Image carousel/grid could not start:", error);
  process.exitCode = 1;
});
