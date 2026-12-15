import type { Express } from "express";

const SCHOOL_ORIGIN = "https://isinschools.org";
const DEFAULT_SERVICE_PATHS = {
  admin: "/admin/login.php",
  jobs: "/job_application.php",
  support: "/support.php",
} as const;

export function getAllowedSchoolUrl(rawPath: unknown, rawService: unknown) {
  const service = typeof rawService === "string" ? rawService as keyof typeof DEFAULT_SERVICE_PATHS : undefined;
  const requested = typeof rawPath === "string" ? rawPath : service ? DEFAULT_SERVICE_PATHS[service] : undefined;
  if (!requested) return null;
  try {
    const url = new URL(requested, SCHOOL_ORIGIN);
    if (url.origin !== SCHOOL_ORIGIN || !url.pathname.startsWith("/")) return null;
    return url;
  } catch { return null; }
}

function rewritePageForEmbeddedView(html: string) {
  const proxyPrefix = "/api/school-page?path=";
  const head = `<base href="${SCHOOL_ORIGIN}/"><script>(function(){const origin='${SCHOOL_ORIGIN}',proxy='${proxyPrefix}';const toProxy=(value)=>{try{const u=new URL(value,origin);return u.origin===origin?proxy+encodeURIComponent(u.pathname+u.search):value}catch{return value}};const update=()=>{document.querySelectorAll('a[href]').forEach((link)=>{link.href=toProxy(link.href)});document.querySelectorAll('form').forEach((form)=>{form.action=toProxy(form.action||location.href)})};document.addEventListener('DOMContentLoaded',update);})();</script>`;
  return /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (match) => `${match}${head}`) : `${head}${html}`;
}

export function registerSchoolPageProxy(app: Express) {
  app.all("/api/school-page", async (req, res) => {
    const target = getAllowedSchoolUrl(req.query.path, req.query.service);
    if (!target) { res.status(400).send("Invalid school service path"); return; }

    try {
      const headers = new Headers();
      const incomingType = req.header("content-type");
      if (incomingType) headers.set("content-type", incomingType);
      headers.set("accept", req.header("accept") || "text/html,application/xhtml+xml");

      let body: BodyInit | undefined;
      let usesIncomingStream = false;
      if (!["GET", "HEAD"].includes(req.method)) {
        if (req.is("application/json")) body = JSON.stringify(req.body ?? {});
        else if (req.is("application/x-www-form-urlencoded")) body = new URLSearchParams(req.body ?? {}).toString();
        else { body = req as unknown as BodyInit; usesIncomingStream = true; }
      }

      const upstream = await fetch(target, { method: req.method, headers, body, redirect: "follow", ...(usesIncomingStream ? { duplex: "half" as const } : {}) });
      const contentType = upstream.headers.get("content-type") || "text/html; charset=utf-8";
      res.status(upstream.status);
      res.set("Content-Type", contentType);
      res.set("Cache-Control", "no-store");
      res.set("Content-Security-Policy", "frame-ancestors *");

      if (contentType.includes("text/html")) res.send(rewritePageForEmbeddedView(await upstream.text()));
      else res.send(Buffer.from(await upstream.arrayBuffer()));
    } catch (error) {
      console.error("[SchoolPageProxy] failed:", error);
      res.status(502).send("School page unavailable");
    }
  });
}
