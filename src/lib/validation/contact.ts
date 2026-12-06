export type ValidationResult =
  | { valid: true; normalized: string }
  | { valid: false; error: string };

const EMAIL_REGEX =
  /^[a-z0-9](?:[a-z0-9._+-]*[a-z0-9])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;

/**
 * Validates and normalizes an email address.
 * Supports standard domains as well as `.local` / `.invalid` test TLDs.
 */
export function validateEmail(raw: unknown): ValidationResult {
  if (typeof raw !== "string") {
    return { valid: false, error: "A valid email address is required." };
  }
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) {
    return { valid: false, error: "Please enter your email address." };
  }
  if (trimmed.length > 254 || /\s/.test(trimmed)) {
    return { valid: false, error: "Please enter a valid email address." };
  }
  const parts = trimmed.split("@");
  if (parts.length !== 2) {
    return { valid: false, error: "Please enter a valid email address (e.g. name@example.com)." };
  }
  const [local, domain] = parts;
  if (!local || local.length > 64 || local.includes("..") || domain.includes("..")) {
    return { valid: false, error: "Please enter a valid email address." };
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return { valid: false, error: "Please enter a valid email address (e.g. name@example.com)." };
  }
  const tld = domain.split(".").pop() || "";
  if (tld.length < 2 || !/^[a-z]+$/i.test(tld)) {
    return { valid: false, error: "Please enter an email address with a valid domain (e.g. .com, .in, .edu)." };
  }
  return { valid: true, normalized: trimmed };
}

/**
 * Validates and normalizes a mobile number.
 * - Accepts 10-digit Indian mobile numbers (starting with 6-9), optionally prefixed with +91, 91, or 0.
 * - Accepts valid E.164 international mobile numbers with a leading '+' and 10-15 total digits.
 * - Rejects alphabetic characters, invalid formatting, or repeated-digit dummy numbers.
 */
export function validateMobileNumber(
  raw: unknown,
  options: { required?: boolean } = {}
): ValidationResult {
  const { required = true } = options;
  if (raw === null || raw === undefined) {
    return required
      ? { valid: false, error: "Please enter your mobile number." }
      : { valid: true, normalized: "" };
  }
  if (typeof raw !== "string") {
    return { valid: false, error: "Please enter a valid mobile number." };
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return required
      ? { valid: false, error: "Please enter your mobile number." }
      : { valid: true, normalized: "" };
  }

  if (!/^[0-9+\-\s()]+$/.test(trimmed)) {
    return {
      valid: false,
      error: "Mobile number can only contain digits, spaces, '+', '-', or parentheses.",
    };
  }

  const plusCount = (trimmed.match(/\+/g) || []).length;
  if (plusCount > 1 || (plusCount === 1 && !trimmed.startsWith("+"))) {
    return { valid: false, error: "The '+' country code prefix may only appear at the start." };
  }

  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");

  if (digits.length < 10 || digits.length > 15) {
    return {
      valid: false,
      error: "Enter a valid 10-digit mobile number (or international number with country code, 10–15 digits).",
    };
  }

  if (/^(\d)\1+$/.test(digits)) {
    return { valid: false, error: "Please enter a real mobile number (cannot be all identical digits)." };
  }

  // Indian mobile (+91, 91+10 digits, 0+10 digits, or bare 10 digits)
  if ((hasPlus && digits.startsWith("91")) || (!hasPlus && digits.length === 12 && digits.startsWith("91"))) {
    const sub = digits.slice(2);
    if (!/^[6-9]\d{9}$/.test(sub)) {
      return {
        valid: false,
        error: "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9 after +91.",
      };
    }
    if (/^(\d)\1{9}$/.test(sub)) {
      return { valid: false, error: "Please enter a valid mobile number." };
    }
    return { valid: true, normalized: `+91 ${sub}` };
  }

  if (!hasPlus && digits.length === 11 && digits.startsWith("0")) {
    const sub = digits.slice(1);
    if (!/^[6-9]\d{9}$/.test(sub) || /^(\d)\1{9}$/.test(sub)) {
      return {
        valid: false,
        error: "Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.",
      };
    }
    return { valid: true, normalized: `+91 ${sub}` };
  }

  if (!hasPlus) {
    if (digits.length !== 10 || !/^[6-9]\d{9}$/.test(digits)) {
      return {
        valid: false,
        error: "Enter a valid 10-digit mobile number (starting with 6–9) or include a '+' country code.",
      };
    }
    return { valid: true, normalized: `+91 ${digits}` };
  }

  // Other international E.164 numbers (+<country code><subscriber>, 10-15 digits)
  if (digits.startsWith("0")) {
    return { valid: false, error: "Country code after '+' cannot start with 0." };
  }

  return { valid: true, normalized: `+${digits}` };
}
