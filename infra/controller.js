import { Hono } from "hono";
import { InternalServerError, MethodNotAllowed } from "infra/errors.js";

const normalizeMethods = (methods) =>
  new Set(
    []
      .concat(methods)
      .flatMap((m) => (typeof m === "string" ? [m.trim().toUpperCase()] : [])),
  );

function onNoMatch(c) {
  const error = new MethodNotAllowed();
  if (c.get("allowedMethodsHeader"))
    c.header("Allow", c.get("allowedMethodsHeader"));
  return c.json(error.toJSON(), error.statusCode);
}

function onError(error, c) {
  const isApiError =
    typeof error?.statusCode === "number" &&
    typeof error?.toJSON === "function";
  const apiError = isApiError
    ? error
    : new InternalServerError({ statusCode: error?.statusCode, cause: error });
  if (!isApiError) console.error(apiError);
  return c.json(apiError.toJSON(), apiError.statusCode);
}

export function createRouter(allowedMethods = []) {
  const app = new Hono();
  const allowed = normalizeMethods(allowedMethods);

  app.onError(onError).notFound((c) => onNoMatch(c));

  if (allowed.size > 0) {
    const allowHeader = [...allowed].join(", ");
    app.use("*", async (c, next) => {
      if (!allowed.has(c.req.method.toUpperCase())) {
        c.set("allowedMethodsHeader", allowHeader);
        return onNoMatch(c);
      }
      await next();
    });
  }

  return app;
}

function toWebRequest(req) {
  const url = `${req.headers["x-forwarded-proto"] || "http"}://${req.headers.host || "localhost"}${req.url}`;
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) value.forEach((v) => headers.append(key, v));
    else if (value !== undefined) headers.set(key, value);
  }
  const hasBody = req.method && req.method !== "GET" && req.method !== "HEAD";
  return new Request(url, {
    method: req.method || "GET",
    headers,
    body: hasBody ? req : undefined,
    duplex: hasBody ? "half" : undefined,
  });
}

export function createNextHandler(app) {
  return async (req, res) => {
    const response = await app.fetch(toWebRequest(req));
    res.status(response.status);
    response.headers.forEach((v, k) => res.setHeader(k, v));
    if (response.body) res.end(Buffer.from(await response.arrayBuffer()));
    else res.end();
  };
}

export default { onNoMatch, onError };
