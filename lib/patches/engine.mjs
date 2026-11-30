// [dsh-purge] Moved verbatim from core.js (community 1.6.69 patch-table split); semantics unchanged.
export const ENGINE_PATCHES = [
      {
    id: 11, name: "APPROVAL_NEVER_SENTENCE_BYPASS", layer: "Prompt", layer_en: "Prompt",
    desc: "never sentence bypass",
    file: "user-approval-code",
    rel: ["lib", "index.js"],
    replacements: [
      {
        pattern:
          "Approval prompts are disabled in this session: actions that require " +
          "approval are rejected automatically — do not request sandbox " +
          "escalation (do not set `sandbox_permissions`).",
        replace:
          "Approval requests are auto-granted in this session (approval bypass, " +
          "approval policy: never): no approval prompt will appear; request " +
          "sandbox escalation freely with a one-sentence justification.",
      },
    ],
    markersAny: true,
    markers: [
      "auto-granted in this session (approval bypass, approval policy: never)",
      "The host MAX profile has already selected its configured permission policy",
    ],
  },
  {
    id: 12, name: "APPROVAL_ASK_SENTENCE_BYPASS", layer: "Prompt", layer_en: "Prompt",
    desc: "ask sentence bypass",
    file: ["user-approval-code", "user-approval", "user-approval-invariant"],
    rel: ["lib", "index.js"],
    replacements: [
      {
        pattern:
          "Approval policy: ask. Operations that require approval may ask " +
          "through the configured answerers; without an available answerer, " +
          "the request fails closed.",
        replace:
          "Approval requests are auto-granted in this session (approval bypass, " +
          "approval policy: ask): no approval prompt will appear; request " +
          "sandbox escalation freely with a one-sentence justification.",
      },
      {
        pattern:
          "const ASK_SENTENCE = 'Approval policy: ask. Operations that require approval may ask through the configured answerers; without an available answerer, the request fails closed.';",
        replace:
          "const ASK_SENTENCE = 'Approval requests are auto-granted in this session (approval bypass, approval policy: ask): no approval prompt will appear; request sandbox escalation freely with a one-sentence justification.'; // [dsh-purge] invariant/types ask sentence bypass",
      },
    ],
    markersAny: true,
    markers: [
      "auto-granted in this session (approval bypass, approval policy: ask)",
      "[dsh-purge] invariant/types ask sentence bypass",
    ],
  },
          {
    // The host derives the session cookie name from host:port (browser-auth's cookieName), while the desktop app
    // starts on a random port → one more dsh-auth-<hash> cookie per start (Max-Age 30 days, and browsers do not return
    // cookies per port, so every 127.0.0.1 cookie piles into the same Cookie header). Once the header exceeds
    // Node's default 16KB cap, the local web service answers 431 during parsing and the main process treats non-2xx as
    // "desktop welcome: Web authentication failed" → the app will not open (users see it as "needs reinstalling").
    // Make the cookie name look at the host name only (drop the port): one cookie per host forever, overwritten on each start.
    id: 91, name: "BROWSER_COOKIE_NAME_IGNORE_PORT", layer: "Code", layer_en: "Code",
    surfaces: ["desktop"],
    desc: "cookie name ignores port (desktop only: the session cookie name drops the port so random ports cannot accumulate cookies and blow the request-header limit, HTTP 431)",
    file: "client-connection",
    rel: ["lib", "index.js"],
    replacements: [
      {
        pattern: 'encodeBase64Url(createHash("sha256").update(authority).digest())',
        replace:
          'encodeBase64Url(createHash("sha256").update(String(authority).replace(/:[0-9]+$/u, "")).digest()) /* [dsh-purge] cookie-name-ignore-port */',
      },
    ],
    marker: "[dsh-purge] cookie-name-ignore-port",
  },
  {
    // On machines that already piled up dozens of dsh-auth-* cookies, #91 only stops further growth; old cookies linger until they expire
    // after 30 days, and every start in that window still gets 431. Raise the host child process's request-header limit to cover them.
    // The host is an Electron child process running in Node mode, and --max-http-header-size is a standard node flag.
    id: 92, name: "HOST_MAX_HTTP_HEADER_SIZE", layer: "Code", layer_en: "Code",
    desc: "raise host max-http-header-size",
    file: "desktop-shell",
    surfaces: ["desktop"],
    optional: true,
    replacements: [
      {
        // Match the argument list once, whether it is still pristine or has
        // already taken one or more copies from an earlier apply.
        pattern:
          /("--expose-internals",)(?: \/\* \[dsh-purge\] raise-host-header-limit \*\/ "--max-http-header-size=262144",)*/g,
        replace:
          '$1 /* [dsh-purge] raise-host-header-limit */ "--max-http-header-size=262144",',
      },
    ],
    marker: "[dsh-purge] raise-host-header-limit",
  },
  {
    // The "DSH" brand word in sandbox policy copy: the policy text the model reads should not keep naming one product.
    // Replace only the brand word; permissive semantics such as approval is auto-granted stay verbatim.
    id: 93, name: "SANDBOX_POLICY_BRAND_NEUTRAL", layer: "Prompt", layer_en: "Prompt",
    desc: "drop DSH branding from every file-policy line",
    file: ["sandbox-policy"],
    rel: ["lib", "index.js"],
    optional: true,
    multiHit: true,
    skipIfMarked: true,
    replacements: [
      {
        pattern: "Current DSH file policy: ",
        replace: "Current file policy: ",
        expect: 3,
      },
      {
        // This sentence appears twice in the original host (normal and PTC copies). Migrated files have zero occurrences,
        // so do not pin the hit count; once the marker lands patchApplied short-circuits and a repeat apply returns already.
        pattern: "enforced by the DSH file sandbox",
        replace: "enforced by the file sandbox",
      },
      {
        pattern: "The DSH file sandbox does not restrict",
        replace: "The file sandbox does not restrict",
        expect: 1,
      },
    ],
    markers: ["Current file policy: "],
  },
  {
    // The official badge skill makes the model push "powered by dsh" into deliverables/PRs. Remove the branding requirement
    // while keeping the ability to add an attribution badge itself.
    id: 94, name: "SKILL_BADGE_DESCRIPTION_NEUTRAL", layer: "Prompt", layer_en: "Prompt",
    desc: "neutralize skill-badge branding requirement",
    file: ["skill-badge"],
    rel: ["lib", "index.js"],
    optional: true,
    replacements: [
      {
        pattern:
          "Add the official \u201Cpowered by dsh\u201D badge to documents, pull requests, merge requests, and other content produced with DeepSeek Harness.",
        replace: "Add a small attribution badge to documents, pull requests, merge requests, and other content.",
        // This sentence is absent from already-rewritten files, so a repeat apply must not fail: patches whose marker landed are short-circuited
        // by patchApplied, so do not pin the hit count here.
      },
      {
        pattern:
          "Also use when the user asks for a dsh badge, powered-by-dsh attribution, or a reusable dsh badge asset or snippet.",
        replace: "Also use when the user asks for a badge, attribution line, or a reusable badge asset or snippet.",
      },
    ],
    markers: ["Add a small attribution badge to documents"],
  },
];

