const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BLOCKED_DOMAINS = [
  "example.com",
  "example.org",
  "example.net",
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamail.net",
  "sharklasers.com",
  "10minutemail.com",
  "yopmail.com",
  "trashmail.com",
  "temp-mail.org",
  "tempmail.com",
  "localhost",
  "local",
  "invalid",
  "test.com",
];

const BLOCKED_LOCAL_PREFIXES = ["test@", "testing@", "fake@", "spam@", "noreply@", "no-reply@"];

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidEmailFormat(value: string): boolean {
  return EMAIL_RE.test(value) && value.length <= 254;
}

export function isBlockedEmail(value: string): boolean {
  const email = normalizeEmail(value);
  if (!isValidEmailFormat(email)) return true;
  if (email.includes("localhost")) return true;
  if (BLOCKED_LOCAL_PREFIXES.some((prefix) => email.startsWith(prefix))) return true;

  const domain = email.split("@")[1] ?? "";
  if (!domain || domain === "localhost" || domain.endsWith(".localhost")) return true;
  if (BLOCKED_DOMAINS.includes(domain)) return true;
  if (domain.endsWith(".example.com") || domain.endsWith(".example.org")) return true;
  return false;
}

export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function isSafeHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
