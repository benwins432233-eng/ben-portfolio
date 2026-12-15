import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { inspectAttr } from "kimi-plugin-inspect-react";

function localApiPlugin(): Plugin {
  return {
    name: "ben-wins-local-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split("?")[0] || "";
        const routeMap: Record<string, string> = {
          "/api/auth": "/api/auth.ts",
          "/api/portfolio": "/api/portfolio.ts",
          "/api/messages": "/api/messages.ts",
          "/api/contact": "/api/contact.ts",
          "/api/sitemap": "/api/sitemap.ts",
          "/sitemap.xml": "/api/sitemap.ts",
        };

        const targetModule = routeMap[url];
        if (!targetModule) return next();

        try {
          const mod = await server.ssrLoadModule(targetModule);
          const wrappedRes = Object.assign(res, {
            status(code: number) {
              res.statusCode = code;
              return wrappedRes;
            },
            json(data: unknown) {
              if (!res.headersSent) {
                res.setHeader("Content-Type", "application/json; charset=utf-8");
              }
              res.end(JSON.stringify(data));
              return wrappedRes;
            },
            send(body: string | Buffer) {
              res.end(body);
              return wrappedRes;
            },
          });
          await mod.default(req, wrappedRes);
        } catch (err) {
          console.error("Local API middleware error:", err);
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify({ error: "Erreur serveur locale." }));
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: "/",
  plugins: [inspectAttr(), react(), localApiPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
