import "server-only";

type EndpointName =
  | "FLOWERS_GET_URL"
  | "FLOWERS_POST_URL"
  | "FLOWERS_LOGIN_URL"
  | "FLOWERS_FLORIST_LOGIN_URL"
  | "FLOWERS_FLORIST_REGISTER_URL"
  | "FLOWERS_ADMIN_FLOWERS_URL"
  | "FLOWERS_ADMIN_NOTIFICATIONS_URL"
  | "FLOWERS_ADMIN_GLOBAL_PUSH_URL"
  | "FLOWERS_USER_LOOKUP_URL";

export class ConfigError extends Error {}

/** Lee una URL de endpoint desde las variables de entorno (.env.local). */
export function getEndpoint(name: EndpointName): string {
  const value = process.env[name]?.trim();
  if (value) return value;

  if (
    name === "FLOWERS_POST_URL" ||
    name === "FLOWERS_LOGIN_URL" ||
    name === "FLOWERS_FLORIST_LOGIN_URL" ||
    name === "FLOWERS_FLORIST_REGISTER_URL" ||
    name === "FLOWERS_ADMIN_FLOWERS_URL" ||
    name === "FLOWERS_ADMIN_NOTIFICATIONS_URL" ||
    name === "FLOWERS_ADMIN_GLOBAL_PUSH_URL" ||
    name === "FLOWERS_USER_LOOKUP_URL"
  ) {
    const catalogUrl = process.env.FLOWERS_GET_URL?.trim();
    if (catalogUrl) {
      let url: URL;
      try {
        url = new URL(catalogUrl);
      } catch {
        throw new ConfigError("FLOWERS_GET_URL debe ser una URL válida para derivar las rutas de administración.");
      }

      const path = url.pathname.replace(/\/+$/, "");
      if (!path.endsWith("/flowers")) {
        throw new ConfigError(
          `Define ${name} en .env.local porque FLOWERS_GET_URL no termina en /flowers.`,
        );
      }
      const endpointPath = {
        FLOWERS_POST_URL: "/keepsakes/florist",
        FLOWERS_LOGIN_URL: "/auth/login",
        FLOWERS_FLORIST_LOGIN_URL: "/auth/florist/login",
        FLOWERS_FLORIST_REGISTER_URL: "/auth/florist/register",
        FLOWERS_ADMIN_FLOWERS_URL: "/admin/flowers",
        FLOWERS_ADMIN_NOTIFICATIONS_URL: "/admin/notifications",
        FLOWERS_ADMIN_GLOBAL_PUSH_URL: "/admin/notifications/global-push",
        FLOWERS_USER_LOOKUP_URL: "/users/by-username",
      }[name];
      url.pathname = `${path.slice(0, -"/flowers".length)}${endpointPath}`;
      url.search = "";
      url.hash = "";
      return url.toString();
    }
  }

  throw new ConfigError(
    `Falta la variable de entorno ${name}. Defínela en .env.local (ver .env.example).`,
  );
}

/** Headers comunes para llamar a la API existente. */
export function upstreamHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  const token = process.env.FLOWERS_API_TOKEN?.trim();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}
