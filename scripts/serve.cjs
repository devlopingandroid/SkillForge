const http = require("node:http"),
  path = require("node:path"),
  fs = require("node:fs");
http
  .createServer((req, res) => {
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
    let file = path.resolve(
      "dist",
      "." +
        new URL(req.url, "http://localhost").pathname.replace(
          /^\/$/,
          "/index.html",
        ),
    );
    if (!path.extname(file) && file.startsWith(path.resolve('dist') + path.sep)) file=path.resolve('dist/index.html');
    if (
      !file.startsWith(path.resolve("dist") + path.sep) ||
      !fs.existsSync(file) ||
      !fs.statSync(file).isFile()
    ) {
      res.writeHead(404);
      return res.end();
    }
    res.setHeader(
      "Content-Type",
      {
        ".html": "text/html",
        ".js": "application/javascript",
        ".wasm": "application/wasm",
        ".css": "text/css",
      }[path.extname(file)] || "application/octet-stream",
    );
    fs.createReadStream(file).pipe(res);
  })
  .listen(8174, "127.0.0.1");
