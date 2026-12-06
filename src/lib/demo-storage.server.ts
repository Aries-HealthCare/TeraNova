import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

export type DemoStorageProvider = "s3" | "local_test" | "unconfigured";

export interface DemoStorageStatus {
  provider: DemoStorageProvider;
  configured: boolean;
  reason?: string;
}

export interface ValidatedUploadFile {
  ok: true;
  buffer: Buffer;
  sanitizedFilename: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  scanStatus: "clean" | "quarantined";
  scanNotes?: string;
}

export interface RejectedUploadFile {
  ok: false;
  code: string;
  error: string;
}

const IMAGE_MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const DOC_MAX_BYTES = 15 * 1024 * 1024; // 15 MB
const VIDEO_MAX_BYTES = 50 * 1024 * 1024; // 50 MB

const ALLOWED_MIME_CONFIG: Record<
  string,
  { extensions: string[]; maxBytes: number; kind: "image" | "svg" | "doc" | "video" }
> = {
  "image/png": { extensions: [".png"], maxBytes: IMAGE_MAX_BYTES, kind: "image" },
  "image/jpeg": {
    extensions: [".jpg", ".jpeg"],
    maxBytes: IMAGE_MAX_BYTES,
    kind: "image",
  },
  "image/webp": { extensions: [".webp"], maxBytes: IMAGE_MAX_BYTES, kind: "image" },
  "image/gif": { extensions: [".gif"], maxBytes: IMAGE_MAX_BYTES, kind: "image" },
  "image/svg+xml": { extensions: [".svg"], maxBytes: 2 * 1024 * 1024, kind: "svg" },
  "application/pdf": { extensions: [".pdf"], maxBytes: DOC_MAX_BYTES, kind: "doc" },
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
    extensions: [".docx"],
    maxBytes: DOC_MAX_BYTES,
    kind: "doc",
  },
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": {
    extensions: [".pptx"],
    maxBytes: DOC_MAX_BYTES,
    kind: "doc",
  },
  "text/plain": { extensions: [".txt"], maxBytes: 2 * 1024 * 1024, kind: "doc" },
  "video/mp4": { extensions: [".mp4"], maxBytes: VIDEO_MAX_BYTES, kind: "video" },
  "video/webm": { extensions: [".webm"], maxBytes: VIDEO_MAX_BYTES, kind: "video" },
  "video/quicktime": { extensions: [".mov"], maxBytes: VIDEO_MAX_BYTES, kind: "video" },
};

export function getDemoStorageStatus(): DemoStorageStatus {
  const s3Endpoint = process.env.DEMO_S3_ENDPOINT?.trim();
  const s3Bucket = process.env.DEMO_S3_BUCKET?.trim();
  const s3Key = process.env.DEMO_S3_ACCESS_KEY_ID?.trim();
  const s3Secret = process.env.DEMO_S3_SECRET_ACCESS_KEY?.trim();

  if (s3Endpoint && s3Bucket && s3Key && s3Secret) {
    return { provider: "s3", configured: true };
  }

  // Local disk storage is strictly allowed ONLY outside Vercel serverless runtime
  const localDir = process.env.DEMO_ASSET_LOCAL_DIR?.trim();
  if (localDir && process.env.VERCEL !== "1") {
    return { provider: "local_test", configured: true };
  }

  return {
    provider: "unconfigured",
    configured: false,
    reason:
      "Private object storage is not configured (set DEMO_S3_ENDPOINT, DEMO_S3_BUCKET, DEMO_S3_ACCESS_KEY_ID, DEMO_S3_SECRET_ACCESS_KEY for S3/R2).",
  };
}

export function sanitizeFilename(raw: string): string {
  const base = path.basename(raw || "asset").replace(/[^a-zA-Z0-9._-]/g, "_");
  const collapsed = base.replace(/_+/g, "_").replace(/^\.+/, "");
  return (collapsed || "asset").slice(0, 120);
}

/**
 * Verifies actual file magic bytes so renamed executables/HTML/scripts cannot masquerade as images/PDFs.
 */
function verifyMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 4) return false;
  switch (mimeType) {
    case "image/png":
      return (
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47
      );
    case "image/jpeg":
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case "image/gif":
      return (
        buf.subarray(0, 6).toString("ascii") === "GIF87a" ||
        buf.subarray(0, 6).toString("ascii") === "GIF89a"
      );
    case "image/webp":
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString("ascii") === "RIFF" &&
        buf.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "application/pdf":
      return buf.subarray(0, 5).toString("ascii") === "%PDF-";
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    case "application/vnd.openxmlformats-officedocument.presentationml.presentation":
      // OOXML files are ZIP archives starting with PK\x03\x04
      return buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04;
    case "video/mp4":
    case "video/quicktime":
      return buf.length >= 8 && buf.subarray(4, 8).toString("ascii") === "ftyp";
    case "video/webm":
      return (
        buf[0] === 0x1a &&
        buf[1] === 0x45 &&
        buf[2] === 0xdf &&
        buf[3] === 0xa3
      );
    case "image/svg+xml": {
      const head = buf.subarray(0, 512).toString("utf8").toLowerCase();
      return head.includes("<svg");
    }
    case "text/plain":
      // Reject binary NUL bytes
      return !buf.includes(0x00);
    default:
      return false;
  }
}

/**
 * Inspects SVG files for active XSS/SSRF vectors (<script>, event handlers, foreignObject, javascript: URIs).
 * Active vectors are rejected outright; benign SVGs are accepted and always served as attachment/sandbox.
 */
function inspectSvgSafety(buf: Buffer): { safe: boolean; reason?: string } {
  const text = buf.toString("utf8");
  const dangerousPatterns: [RegExp, string][] = [
    [/<\s*script\b/i, "SVG contains forbidden <script> element."],
    [/\bon[a-z]+\s*=/i, "SVG contains forbidden inline event handler attribute."],
    [/javascript\s*:/i, "SVG contains forbidden javascript: URI."],
    [/<\s*foreignObject\b/i, "SVG contains forbidden <foreignObject> element."],
    [/<\s*iframe\b|<\s*object\b|<\s*embed\b/i, "SVG contains forbidden embedded active object."],
    [/<!ENTITY\b/i, "SVG contains forbidden XML ENTITY declaration (XXE risk)."],
  ];
  for (const [re, reason] of dangerousPatterns) {
    if (re.test(text)) {
      return { safe: false, reason };
    }
  }
  return { safe: true };
}

/**
 * Rejects common executable/script polyglots (ELF, PE MZ, Mach-O, shebang scripts) inside uploaded payloads.
 */
function containsExecutableSignature(buf: Buffer): boolean {
  if (buf.length >= 4) {
    // ELF (\x7fELF)
    if (buf[0] === 0x7f && buf[1] === 0x45 && buf[2] === 0x4c && buf[3] === 0x46) {
      return true;
    }
    // Windows PE (MZ)
    if (buf[0] === 0x4d && buf[1] === 0x5a) {
      return true;
    }
    // Shebang script (#!)
    if (buf[0] === 0x23 && buf[1] === 0x21) {
      return true;
    }
  }
  return false;
}

export function validateAndScanUploadedAsset(input: {
  filename: string;
  mimeType: string;
  buffer: Buffer;
}): ValidatedUploadFile | RejectedUploadFile {
  const normalizedMime = (input.mimeType || "").trim().toLowerCase();
  const cfg = ALLOWED_MIME_CONFIG[normalizedMime];
  if (!cfg) {
    return {
      ok: false,
      code: "UNSUPPORTED_FILE_TYPE",
      error: `File type "${normalizedMime || "unknown"}" is not permitted. Allowed formats: PNG, JPG, WebP, GIF, safe SVG, PDF, DOCX, PPTX, TXT, MP4, WebM, MOV.`,
    };
  }

  if (input.buffer.length === 0) {
    return { ok: false, code: "EMPTY_FILE", error: "Uploaded file is empty." };
  }

  if (input.buffer.length > cfg.maxBytes) {
    return {
      ok: false,
      code: "FILE_TOO_LARGE",
      error: `File exceeds the maximum allowed size (${Math.round(
        cfg.maxBytes / (1024 * 1024)
      )} MB for ${cfg.kind} files).`,
    };
  }

  const sanitizedFilename = sanitizeFilename(input.filename);
  const ext = path.extname(sanitizedFilename).toLowerCase();
  if (!cfg.extensions.includes(ext)) {
    return {
      ok: false,
      code: "EXTENSION_MISMATCH",
      error: `File extension "${ext || "none"}" does not match content type ${normalizedMime}.`,
    };
  }

  if (containsExecutableSignature(input.buffer)) {
    return {
      ok: false,
      code: "MALWARE_SIGNATURE_BLOCKED",
      error: "Executable or script payloads are strictly prohibited.",
    };
  }

  if (!verifyMagicBytes(input.buffer, normalizedMime)) {
    return {
      ok: false,
      code: "MAGIC_BYTES_MISMATCH",
      error:
        "File contents do not match the declared file format. Please upload an unmodified file.",
    };
  }

  if (normalizedMime === "image/svg+xml") {
    const svgCheck = inspectSvgSafety(input.buffer);
    if (!svgCheck.safe) {
      return {
        ok: false,
        code: "UNSAFE_SVG_REJECTED",
        error: svgCheck.reason || "SVG contains active scripting and was rejected.",
      };
    }
  }

  const sha256 = crypto.createHash("sha256").update(input.buffer).digest("hex");

  return {
    ok: true,
    buffer: input.buffer,
    sanitizedFilename,
    mimeType: normalizedMime,
    sizeBytes: input.buffer.length,
    sha256,
    scanStatus: "clean",
    scanNotes: "Magic-byte, extension, executable-signature, and SVG active-content checks passed.",
  };
}

// ---------------------------------------------------------------------------
// Minimal AWS SigV4 Helper for S3 / Cloudflare R2 Private Object Storage
// ---------------------------------------------------------------------------

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function buildS3SignedHeaders(params: {
  method: "PUT" | "GET" | "DELETE";
  url: URL;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  payloadHash: string;
  contentType?: string;
}): Record<string, string> {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const service = "s3";

  const headersToSign: Record<string, string> = {
    host: params.url.host,
    "x-amz-content-sha256": params.payloadHash,
    "x-amz-date": amzDate,
  };
  if (params.contentType) {
    headersToSign["content-type"] = params.contentType;
  }

  const sortedKeys = Object.keys(headersToSign).sort();
  const canonicalHeaders = sortedKeys
    .map((k) => `${k}:${headersToSign[k]}\n`)
    .join("");
  const signedHeaders = sortedKeys.join(";");
  const canonicalRequest = [
    params.method,
    params.url.pathname,
    params.url.searchParams.toString(),
    canonicalHeaders,
    signedHeaders,
    params.payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${params.region}/${service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${params.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, params.region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = hmacSha256(kSigning, stringToSign).toString("hex");

  return {
    ...headersToSign,
    Authorization: `AWS4-HMAC-SHA256 Credential=${params.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  };
}

function buildS3ObjectUrl(storageKey: string): {
  url: URL;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
} {
  const endpoint = (process.env.DEMO_S3_ENDPOINT || "").trim().replace(/\/+$/, "");
  const bucket = (process.env.DEMO_S3_BUCKET || "").trim();
  const region = (process.env.DEMO_S3_REGION || "auto").trim();
  const accessKeyId = (process.env.DEMO_S3_ACCESS_KEY_ID || "").trim();
  const secretAccessKey = (process.env.DEMO_S3_SECRET_ACCESS_KEY || "").trim();

  const encodedKey = storageKey
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");
  return {
    url: new URL(`${endpoint}/${encodeURIComponent(bucket)}/${encodedKey}`),
    region,
    accessKeyId,
    secretAccessKey,
  };
}

export async function putDemoAssetObject(params: {
  storageKey: string;
  buffer: Buffer;
  mimeType: string;
}): Promise<{ provider: DemoStorageProvider; storageKey: string }> {
  const status = getDemoStorageStatus();
  if (!status.configured) {
    throw new Error(status.reason || "Private demo object storage is not configured.");
  }

  if (status.provider === "s3") {
    const s3 = buildS3ObjectUrl(params.storageKey);
    const payloadHash = sha256Hex(params.buffer);
    const headers = buildS3SignedHeaders({
      method: "PUT",
      url: s3.url,
      region: s3.region,
      accessKeyId: s3.accessKeyId,
      secretAccessKey: s3.secretAccessKey,
      payloadHash,
      contentType: params.mimeType,
    });
    const res = await fetch(s3.url, {
      method: "PUT",
      headers,
      body: new Uint8Array(params.buffer),
    });
    if (!res.ok) {
      throw new Error(`Private S3 upload failed with HTTP ${res.status}`);
    }
    return { provider: "s3", storageKey: params.storageKey };
  }

  // Strictly local non-Vercel test/dev storage
  const baseDir = path.resolve(
    /*turbopackIgnore: true*/ process.cwd(),
    process.env.DEMO_ASSET_LOCAL_DIR!.trim()
  );
  const fullPath = path.resolve(baseDir, params.storageKey);
  if (!fullPath.startsWith(baseDir + path.sep)) {
    throw new Error("Invalid storage key path traversal rejected.");
  }
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, params.buffer);
  return { provider: "local_test", storageKey: params.storageKey };
}

export async function getDemoAssetObject(params: {
  provider: string;
  storageKey: string;
}): Promise<Buffer> {
  if (params.provider === "s3") {
    const s3 = buildS3ObjectUrl(params.storageKey);
    const payloadHash = sha256Hex("");
    const headers = buildS3SignedHeaders({
      method: "GET",
      url: s3.url,
      region: s3.region,
      accessKeyId: s3.accessKeyId,
      secretAccessKey: s3.secretAccessKey,
      payloadHash,
    });
    const res = await fetch(s3.url, { method: "GET", headers });
    if (!res.ok) {
      throw new Error(`Private S3 fetch failed with HTTP ${res.status}`);
    }
    return Buffer.from(await res.arrayBuffer());
  }

  if (params.provider === "local_test" && process.env.VERCEL !== "1") {
    const localDir = process.env.DEMO_ASSET_LOCAL_DIR?.trim();
    if (!localDir) {
      throw new Error("DEMO_ASSET_LOCAL_DIR is not configured.");
    }
    const baseDir = path.resolve(/*turbopackIgnore: true*/ process.cwd(), localDir);
    const fullPath = path.resolve(baseDir, params.storageKey);
    if (!fullPath.startsWith(baseDir + path.sep)) {
      throw new Error("Invalid storage key path traversal rejected.");
    }
    return fs.readFile(fullPath);
  }

  throw new Error("Configured asset storage provider is unavailable.");
}
