export type QuickCheckId =
  | "urgency"
  | "credentials"
  | "shortLinks"
  | "suspiciousDomains";

export interface QuickCheckItem {
  id: QuickCheckId;
  label: string;
  description: string;
  triggered: boolean;
  matches: string[];
}

export interface QuickCheckResult {
  checks: QuickCheckItem[];
  extractedLinks: string[];
  triggeredCount: number;
}

const URGENCY_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\burgent(ly)?\b/i, label: "urgent" },
  { pattern: /\bact now\b/i, label: "act now" },
  { pattern: /\bimmediately\b/i, label: "immediately" },
  { pattern: /\baction required\b/i, label: "action required" },
  { pattern: /\bwithin\s+\d+\s*(hours?|hrs?|minutes?|mins?|days?)\b/i, label: "time deadline" },
  { pattern: /\b(final|last)\s+(warning|notice|chance|reminder)\b/i, label: "final warning" },
  { pattern: /\baccount\s+(has been\s+)?(suspended|locked|restricted|frozen|closed|disabled|compromised)\b/i, label: "account threat" },
  { pattern: /\b(suspended|locked|deactivated|terminated)\b/i, label: "suspension threat" },
  { pattern: /\bexpires?\s+(today|soon|tonight|in\s+\d+)\b/i, label: "expiring deadline" },
  { pattern: /\bunauthorized\s+(login|sign[- ]?in|activity|transaction|access)\b/i, label: "unauthorized alert" },
  { pattern: /\bverify\s+(your\s+)?(account|identity|details|now|immediately)\b/i, label: "forced verification" },
  { pattern: /\bavoid\s+(suspension|penalty|fees|closure)\b/i, label: "penalty threat" },
];

const CREDENTIAL_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\botp\b/i, label: "OTP" },
  { pattern: /\bone[- ]time\s+(password|passcode|code|pin)\b/i, label: "one-time code" },
  { pattern: /\b(verification|security|confirmation|6[- ]digit)\s+code\b/i, label: "verification code" },
  { pattern: /\b(share|send|reply\s+with|enter|confirm|provide)\s+(your\s+|the\s+)?(code|pin|password|passcode)\b/i, label: "code/password request" },
  { pattern: /\bpassword\b/i, label: "password" },
  { pattern: /\bpasscode\b/i, label: "passcode" },
  { pattern: /\bpin\s*(number|code)?\b/i, label: "PIN" },
  { pattern: /\b(ssn|social\s+security(\s+number)?)\b/i, label: "Social Security number" },
  { pattern: /\b(cvv|cvc|security\s+digits|card\s+number|credit\s+card|debit\s+card)\b/i, label: "payment card details" },
  { pattern: /\b(bank\s+account|routing\s+number|login\s+credentials)\b/i, label: "bank/login details" },
  { pattern: /\b(seed\s+phrase|recovery\s+phrase|secret\s+phrase|private\s+key)\b/i, label: "wallet recovery phrase" },
];

const SHORTENER_DOMAINS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "rb.gy",
  "cutt.ly",
  "shorturl.at",
  "tiny.cc",
  "rebrand.ly",
  "s.id",
  "v.gd",
  "t.ly",
  "short.io",
  "clck.ru",
  "x.co",
  "lnkd.in",
  "adf.ly",
  "bit.do",
]);

const RISKY_TLDS = new Set([
  "xyz",
  "top",
  "click",
  "tk",
  "ml",
  "ga",
  "cf",
  "gq",
  "work",
  "buzz",
  "club",
  "icu",
  "vip",
  "loan",
  "win",
  "cam",
  "support",
  "cfd",
  "sbs",
  "rest",
  "zip",
  "mov",
]);

const BRAND_RULES: Array<{
  keyword: RegExp;
  officialDomains: string[];
  brandName: string;
}> = [
  { keyword: /paypa[l1]/i, officialDomains: ["paypal.com"], brandName: "PayPal" },
  { keyword: /amaz[o0]n/i, officialDomains: ["amazon.com", "amazon.co.uk", "amazon.ca", "amazon.de", "amazon.in", "amzn.to"], brandName: "Amazon" },
  { keyword: /app[l1]e/i, officialDomains: ["apple.com", "icloud.com"], brandName: "Apple" },
  { keyword: /micr[o0]s[o0]ft/i, officialDomains: ["microsoft.com", "live.com", "outlook.com", "office.com"], brandName: "Microsoft" },
  { keyword: /g[o0][o0]g[l1]e/i, officialDomains: ["google.com", "gmail.com", "accounts.google.com"], brandName: "Google" },
  { keyword: /netf[l1]ix/i, officialDomains: ["netflix.com"], brandName: "Netflix" },
  { keyword: /\bchase\b/i, officialDomains: ["chase.com"], brandName: "Chase" },
  { keyword: /wellsfargo/i, officialDomains: ["wellsfargo.com"], brandName: "Wells Fargo" },
  { keyword: /bankofamerica/i, officialDomains: ["bankofamerica.com"], brandName: "Bank of America" },
  { keyword: /\busps\b/i, officialDomains: ["usps.com"], brandName: "USPS" },
  { keyword: /\bfedex\b/i, officialDomains: ["fedex.com"], brandName: "FedEx" },
  { keyword: /\bdhl\b/i, officialDomains: ["dhl.com"], brandName: "DHL" },
  { keyword: /\bvenmo\b/i, officialDomains: ["venmo.com"], brandName: "Venmo" },
  { keyword: /\bzelle\b/i, officialDomains: ["zellepay.com"], brandName: "Zelle" },
  { keyword: /\bcashapp\b/i, officialDomains: ["cash.app"], brandName: "Cash App" },
  { keyword: /\bcoinbase\b/i, officialDomains: ["coinbase.com"], brandName: "Coinbase" },
  { keyword: /\bbinance\b/i, officialDomains: ["binance.com"], brandName: "Binance" },
];

export function sanitizeInput(raw: string): string {
  // Strip null bytes and non-printable control characters while preserving tabs and newlines
  return raw
    .replace(/\u0000/g, "")
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

function extractCandidates(text: string): string[] {
  const found = new Set<string>();

  // Explicit http(s) URLs
  const protocolRegex = /https?:\/\/[^\s<>"')\]}]+/gi;
  const protocolMatches = text.match(protocolRegex) ?? [];
  for (const match of protocolMatches) {
    const cleaned = match.replace(/[.,;:!?]+$/, "");
    if (cleaned) found.add(cleaned);
  }

  // Bare domain links (e.g. bit.ly/abc or secure-paypal-login.xyz/verify)
  const bareDomainRegex =
    /(?:^|[\s(])((?:[a-z0-9-]+\.)+[a-z]{2,15}(?:\/[^\s<>"')\]}]*)?)/gi;
  let bareMatch: RegExpExecArray | null;
  while ((bareMatch = bareDomainRegex.exec(text)) !== null) {
    const candidate = bareMatch[1].replace(/[.,;:!?]+$/, "");
    // Avoid matching email addresses directly before @
    const prefixIndex = bareMatch.index;
    const prevChar = prefixIndex > 0 ? text[prefixIndex] : "";
    if (prevChar === "@") continue;
    // Skip if already captured with http(s)://
    const alreadyCaptured = Array.from(found).some(
      (u) => u.toLowerCase().includes(candidate.toLowerCase()),
    );
    if (!alreadyCaptured && candidate.includes(".")) {
      found.add(candidate);
    }
  }

  return Array.from(found).slice(0, 12);
}

function parseHostname(link: string): { hostname: string; hasAtSymbol: boolean; isHttpOnly: boolean; path: string } {
  const isHttpOnly = /^http:\/\//i.test(link);
  const withProto = /^https?:\/\//i.test(link) ? link : `https://${link}`;
  try {
    const url = new URL(withProto);
    const hasAtSymbol = link.includes("@");
    return {
      hostname: url.hostname.toLowerCase(),
      hasAtSymbol,
      isHttpOnly,
      path: `${url.pathname}${url.search}`.toLowerCase(),
    };
  } catch {
    const stripped = link.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase();
    return {
      hostname: stripped,
      hasAtSymbol: link.includes("@"),
      isHttpOnly,
      path: "",
    };
  }
}

function isOfficialDomain(hostname: string, officialDomains: string[]): boolean {
  return officialDomains.some(
    (official) => hostname === official || hostname.endsWith(`.${official}`),
  );
}

export function runQuickChecks(rawInput: string): QuickCheckResult {
  const text = sanitizeInput(rawInput);
  const extractedLinks = extractCandidates(text);

  // 1. Urgency & pressure words
  const urgencyMatches: string[] = [];
  for (const rule of URGENCY_PATTERNS) {
    const m = text.match(rule.pattern);
    if (m) {
      urgencyMatches.push(m[0]);
    }
  }
  const uniqueUrgency = Array.from(new Set(urgencyMatches)).slice(0, 5);

  // 2. Requests for OTP / password / sensitive credentials
  const credentialMatches: string[] = [];
  for (const rule of CREDENTIAL_PATTERNS) {
    const m = text.match(rule.pattern);
    if (m) {
      credentialMatches.push(m[0]);
    }
  }
  const uniqueCredentials = Array.from(new Set(credentialMatches)).slice(0, 5);

  // 3. Shortened links
  const shortLinkMatches: string[] = [];
  // 4. Suspicious domains & link tricks
  const domainMatches: string[] = [];

  for (const link of extractedLinks) {
    const { hostname, hasAtSymbol, isHttpOnly, path } = parseHostname(link);
    if (!hostname) continue;

    if (SHORTENER_DOMAINS.has(hostname)) {
      shortLinkMatches.push(hostname);
    }

    // Check IP-address host
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
      domainMatches.push(`IP address link (${hostname})`);
    }

    // Check @ trick in URL
    if (hasAtSymbol) {
      domainMatches.push(`Redirect trick using "@" in ${hostname}`);
    }

    // Check punycode homograph
    if (hostname.includes("xn--")) {
      domainMatches.push(`Encoded lookalike domain (${hostname})`);
    }

    // Check high-risk TLD
    const tld = hostname.split(".").pop() ?? "";
    if (RISKY_TLDS.has(tld)) {
      domainMatches.push(`High-risk .${tld} domain (${hostname})`);
    }

    // Check brand lookalike / impersonation
    for (const brand of BRAND_RULES) {
      if (brand.keyword.test(hostname) && !isOfficialDomain(hostname, brand.officialDomains)) {
        domainMatches.push(`Possible ${brand.brandName} lookalike (${hostname})`);
      }
    }

    // Check hyphen-stuffed verification domains
    const mainPart = hostname.split(".").slice(0, -1).join(".");
    const hyphenCount = (mainPart.match(/-/g) ?? []).length;
    if (
      hyphenCount >= 2 &&
      /(login|verify|secure|update|support|account|billing|confirm|help)/i.test(hostname)
    ) {
      domainMatches.push(`Multi-hyphen verification domain (${hostname})`);
    }

    // Check unencrypted HTTP on sensitive path
    if (isHttpOnly && /(login|signin|verify|account|password|bank|pay|wallet)/i.test(path + hostname)) {
      domainMatches.push(`Unencrypted http:// link (${hostname})`);
    }
  }

  // Also check suspicious sender email domains (e.g. support@paypal-verify-alert.com)
  const emailRegex = /[a-z0-9._%+-]+@([a-z0-9.-]+\.[a-z]{2,15})/gi;
  let emailMatch: RegExpExecArray | null;
  while ((emailMatch = emailRegex.exec(text)) !== null) {
    const emailDomain = emailMatch[1].toLowerCase();
    for (const brand of BRAND_RULES) {
      if (brand.keyword.test(emailDomain) && !isOfficialDomain(emailDomain, brand.officialDomains)) {
        domainMatches.push(`Lookalike sender domain (@${emailDomain})`);
      }
    }
    const emailTld = emailDomain.split(".").pop() ?? "";
    if (RISKY_TLDS.has(emailTld)) {
      domainMatches.push(`High-risk sender domain (@${emailDomain})`);
    }
  }

  const uniqueShortLinks = Array.from(new Set(shortLinkMatches)).slice(0, 5);
  const uniqueDomains = Array.from(new Set(domainMatches)).slice(0, 5);

  const checks: QuickCheckItem[] = [
    {
      id: "urgency",
      label: "Urgency & Pressure",
      description: "Phrases rushing you with threats, countdowns, or account lockouts",
      triggered: uniqueUrgency.length > 0,
      matches: uniqueUrgency,
    },
    {
      id: "credentials",
      label: "OTP or Password Request",
      description: "Asks for one-time codes, PINs, passwords, or card details",
      triggered: uniqueCredentials.length > 0,
      matches: uniqueCredentials,
    },
    {
      id: "shortLinks",
      label: "Shortened Links",
      description: "Uses link shorteners that hide the real destination website",
      triggered: uniqueShortLinks.length > 0,
      matches: uniqueShortLinks,
    },
    {
      id: "suspiciousDomains",
      label: "Suspicious Domains",
      description: "Lookalike brand names, raw IP links, or high-risk domain endings",
      triggered: uniqueDomains.length > 0,
      matches: uniqueDomains,
    },
  ];

  return {
    checks,
    extractedLinks,
    triggeredCount: checks.filter((c) => c.triggered).length,
  };
}
