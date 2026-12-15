import { Readable } from "stream";
import { Client } from "basic-ftp";

export const FTP_MAX_SERVERLESS_BYTES = 4 * 1024 * 1024; // 4MB safe cap for Vercel serverless upload body

export interface FtpMediaConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  publicBaseUrl: string;
  secure: boolean;
}

/**
 * Reads Namecheap / external FTP media storage settings from environment variables.
 * Active only when `MEDIA_STORAGE_PROVIDER=ftp` and credentials + public base URL are set.
 */
export function getFtpMediaConfig(): FtpMediaConfig | null {
  const provider = (process.env.MEDIA_STORAGE_PROVIDER || "").trim().toLowerCase();
  if (provider !== "ftp") return null;

  const host = (process.env.MEDIA_FTP_HOST || "").trim();
  const user = (process.env.MEDIA_FTP_USER || "").trim();
  const password = process.env.MEDIA_FTP_PASSWORD || "";
  const publicBaseUrl = (process.env.MEDIA_PUBLIC_BASE_URL || "").trim().replace(/\/+$/, "");

  if (!host || !user || !password || !publicBaseUrl) {
    return null;
  }

  const parsedPort = Number(process.env.MEDIA_FTP_PORT || "21");
  const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 21;
  const secure = (process.env.MEDIA_FTP_SECURE || "true").trim().toLowerCase() !== "false";

  return {
    host,
    port,
    user,
    password,
    publicBaseUrl,
    secure,
  };
}

export function isFtpMediaStorageEnabled(): boolean {
  return getFtpMediaConfig() !== null;
}

function sanitizeRelativeStoragePath(storagePath: string): {
  dirSegments: string[];
  fileName: string;
  normalizedPath: string;
} {
  const parts = storagePath
    .replace(/\\/g, "/")
    .split("/")
    .map((seg) => seg.trim())
    .filter((seg) => seg.length > 0 && seg !== "." && seg !== "..")
    .map((seg) => seg.replace(/[^a-zA-Z0-9._-]/g, "-"));

  if (parts.length === 0) {
    throw new Error("Invalid empty FTP storage path");
  }

  const fileName = parts[parts.length - 1];
  const dirSegments = parts.slice(0, -1);
  return {
    dirSegments,
    fileName,
    normalizedPath: [...dirSegments, fileName].join("/"),
  };
}

/**
 * Uploads a Buffer over FTPS/FTP into the configured media host (e.g. media.artwork-adv.com)
 * and returns its permanent public HTTPS URL.
 */
export async function uploadBufferToFtpMedia(
  storagePath: string,
  buffer: Buffer
): Promise<{ ok: true; publicUrl: string; path: string } | { ok: false; error: string }> {
  const config = getFtpMediaConfig();
  if (!config) {
    return { ok: false, error: "FTP media storage is not configured" };
  }

  let sanitized: ReturnType<typeof sanitizeRelativeStoragePath>;
  try {
    sanitized = sanitizeRelativeStoragePath(storagePath);
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Invalid storage path" };
  }

  const client = new Client(15_000);
  try {
    await client.access({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      secure: config.secure,
      secureOptions: config.secure ? { rejectUnauthorized: false } : undefined,
    });

    if (sanitized.dirSegments.length > 0) {
      await client.ensureDir(sanitized.dirSegments.join("/"));
    }

    await client.uploadFrom(Readable.from(buffer), sanitized.fileName);

    return {
      ok: true,
      publicUrl: `${config.publicBaseUrl}/${sanitized.normalizedPath}`,
      path: sanitized.normalizedPath,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "FTP upload failed",
    };
  } finally {
    client.close();
  }
}
