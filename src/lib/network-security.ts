const IPV4_REGEX = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
const IPV6_REGEX = /^[0-9a-fA-F:]{2,45}$/;

export function isValidIpAddress(raw: string): boolean {
  const ip = raw.trim();
  if (!ip || ip.length > 45) return false;
  const v4 = IPV4_REGEX.exec(ip);
  if (v4) {
    return [v4[1], v4[2], v4[3], v4[4]].every((part) => {
      const n = Number(part);
      return n >= 0 && n <= 255 && String(n) === part;
    });
  }
  return ip.includes(":") && IPV6_REGEX.test(ip);
}

/**
 * Extracts the client IP conservatively without blindly trusting the leftmost
 * caller-controlled X-Forwarded-For entry.
 */
export function extractClientIp(headers: Headers | null | undefined): string {
  if (!headers) return "unknown";

  const cfIp = headers.get("cf-connecting-ip")?.trim();
  if (cfIp && isValidIpAddress(cfIp)) return cfIp;

  const trueClientIp = headers.get("true-client-ip")?.trim();
  if (trueClientIp && isValidIpAddress(trueClientIp)) return trueClientIp;

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp && isValidIpAddress(realIp)) return realIp;

  const xff = headers.get("x-forwarded-for");
  if (xff) {
    const hops = xff
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    for (let i = hops.length - 1; i >= 0; i -= 1) {
      if (isValidIpAddress(hops[i]!)) {
        return hops[i]!;
      }
    }
  }

  return "unknown";
}

function isPrivateOrMetadataIp(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (host === "metadata" || host === "metadata.google.internal") return true;

  const v4 = IPV4_REGEX.exec(host);
  if (v4) {
    const a = Number(v4[1]);
    const b = Number(v4[2]);
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 169 && b === 254) return true; // Cloud IMDS / link-local
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
  }

  if (host.includes(":")) {
    if (host.startsWith("fe80:") || host.startsWith("fc") || host.startsWith("fd")) {
      return true;
    }
    if (host.startsWith("::ffff:")) {
      return isPrivateOrMetadataIp(host.slice(7));
    }
  }

  return false;
}

export function isLoopbackHostname(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

/**
 * Validates outbound service endpoint URLs against SSRF, credential embedding,
 * unsafe schemes, and cloud metadata / private IP targets.
 */
export function validateExternalEndpointUrl(
  rawUrl: string,
  options: { allowLocalhostHttp?: boolean } = {},
): string {
  const allowLocalhostHttp = options.allowLocalhostHttp ?? true;
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error("Configured service endpoint URL is invalid.");
  }

  if (parsed.username || parsed.password) {
    throw new Error("Configured service endpoint URL must not embed credentials.");
  }

  const loopback = isLoopbackHostname(parsed.hostname);
  if (parsed.protocol === "http:") {
    if (!allowLocalhostHttp || !loopback) {
      throw new Error("Configured external endpoint URL must use HTTPS.");
    }
  } else if (parsed.protocol !== "https:") {
    throw new Error("Configured external endpoint URL must use HTTPS.");
  }

  if (!loopback && isPrivateOrMetadataIp(parsed.hostname)) {
    throw new Error("Configured service endpoint cannot target private or metadata IP ranges.");
  }

  return parsed.toString();
}

/**
 * Wraps untrusted user-supplied text inside a randomized nonce boundary
 * so prompt delimiters cannot be forged inside the input payload.
 */
export function wrapUntrustedPromptContent(text: string): {
  tag: string;
  wrapped: string;
} {
  const bytes = new Uint8Array(8);
  globalThis.crypto.getRandomValues(bytes);
  const nonce = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  const tag = `UNTRUSTED_USER_TEXT_${nonce}`;
  return {
    tag,
    wrapped: `<${tag}>\n${text}\n</${tag}>`,
  };
}
