/**
 * Report replay helpers (pure functions, zero dependencies).
 *
 * Goal: give **every score item** in a report a "follow these steps" replay entry instead of a
 * bare "no original request was recorded". The data is already in the store (the tool of each
 * attack step, the target URL, the evidence text); this module turns it into messages Yakit can
 * replay and commands the terminal can run directly.
 *
 * Two bottom lines:
 *   · **Anything synthesized must be labeled with its source** (`synthesized: true`) — an inferred
 *     request and a real capture are not equally trustworthy, and the report has to make that
 *     visible at a glance so a reviewer never mistakes inference for evidence.
 *   · Synthesize only when "the information is sufficient": with a URL, or an explicit curl/httpie
 *     command. Otherwise leave it empty with a note on how to record it — never fabricate.
 */

/**
 * Parse scheme / host / port / path out of a target to complete a synthesized request.
 *
 * IPv6 bracket form must be handled explicitly: in `http://[2001:db8::1]:8080/x` the "colons
 * inside the IPv6 address" and the "port separator colon" are mixed together, and grabbing both
 * with one regex misaligns them (measured: host parsed as `2001:db8:`, path became `:8080/x`, and
 * the synthesized request line came out as `GET :8080/x HTTP/1.1`).
 * So do it in two steps: take the authority from the brackets first, then strip the port at the
 * "last colon".
 *
 * @param target - a string such as `http://h:8080/p` / `10.0.0.5:6379` / `[::1]:22`.
 * @returns `{ scheme, host, port, path, authority }`; null when it cannot be parsed.
 */
function parseTarget(target) {
  const t = String(target || '').trim()
  if (t === '') return null
  const url = /^([a-z][a-z0-9+.-]*):\/\/([^/?#\s]+)([^?#\s]*)?/i.exec(t)
  if (url !== null) {
    const scheme = url[1].toLowerCase()
    const authority = url[2]
    const path = url[3] && url[3] !== '' ? url[3] : '/'
    /* bracketed IPv6: [2001:db8::1]:8080 → host 2001:db8::1, port 8080 */
    const bracket = /^\[([^\]]+)\](?::(\d{1,5}))?$/.exec(authority)
    if (bracket !== null) {
      return {
        scheme, host: bracket[1], port: bracket[2] === undefined ? (scheme === 'https' ? 443 : 80) : Number(bracket[2]),
        path, authority, ipv6: true,
      }
    }
    const portMatch = /:(\d{1,5})$/.exec(authority)
    const host = portMatch === null ? authority : authority.slice(0, -portMatch[0].length)
    return {
      scheme, host,
      port: portMatch === null ? (scheme === 'https' ? 443 : 80) : Number(portMatch[1]),
      path, authority, ipv6: false,
    }
  }
  /* no scheme given: host[:port], and the brackets still have to be recognized first */
  const bracket = /^\[([^\]]+)\](?::(\d{1,5}))?$/.exec(t)
  if (bracket !== null) {
    return { scheme: null, host: bracket[1], port: bracket[2] === undefined ? null : Number(bracket[2]), path: null, authority: t, ipv6: true }
  }
  const bare = /^([^\s/?#:]+)(?::(\d{1,5}))?$/.exec(t)
  if (bare !== null) {
    return { scheme: null, host: bare[1], port: bare[2] === undefined ? null : Number(bare[2]), path: null, authority: t, ipv6: false }
  }
  /* unrecognized shape (bare host with a path, etc.): take the first segment as the host and
     leave the rest to the caller */
  const head = /^([^\s/?#]+)/.exec(t)
  if (head === null) return null
  return { scheme: null, host: head[1], port: null, path: null, authority: t, ipv6: false }
}

/** What tool this command looks like (used to decide whether it can serve as a replay command as-is). */
function commandKind(tool) {
  const t = String(tool || '').trim()
  if (t === '') return null
  if (/^curl\b/i.test(t)) return 'curl'
  if (/^http(ie| x)?\b/i.test(t) || /^http\s/i.test(t)) return 'httpie'
  if (/^(nuclei|ffuf|feroxbuster|gobuster|dirsearch|sqlmap|hydra|nmap|masscan|fscan|gogo)\b/i.test(t)) return 'scanner'
  if (/^(msfconsole|use\s|set\s)/i.test(t)) return 'msf'
  if (/^(python|python3|java|go run|node)\b/i.test(t)) return 'script'
  return 'other'
}

/**
 * Extract the URL and method from one curl command (to complete a replayable HTTP message).
 * Conservative parsing only: return null when nothing can be extracted — do not guess.
 */
function parseCurl(tool) {
  const t = String(tool || '').trim()
  if (!/^curl\b/i.test(t)) return null
  const urlMatch = /(https?:\/\/[^\s'"]+)/i.exec(t)
  if (urlMatch === null) return null
  const methodMatch = /(?:-X|--request)\s+([A-Z]+)/i.exec(t)
  const dataMatch = /(?:-d|--data(?:-raw|-binary|-urlencode)?)\s+(?:'([^']*)'|"([^"]*)"|(\S+))/i.exec(t)
  const headerMatches = Array.from(t.matchAll(/(?:-H|--header)\s+(?:'([^']*)'|"([^"]*)")/gi))
    .map((m) => m[1] !== undefined ? m[1] : m[2])
    .filter((x) => typeof x === 'string' && x.includes(':'))
  const cookieMatch = /(?:-b|--cookie)\s+(?:'([^']*)'|"([^"]*)"|(\S+))/i.exec(t)
  const data = dataMatch === null ? null : (dataMatch[1] ?? dataMatch[2] ?? dataMatch[3] ?? null)
  const method = methodMatch !== null ? methodMatch[1].toUpperCase() : (data === null ? 'GET' : 'POST')
  return {
    url: urlMatch[1], method, data,
    headers: headerMatches,
    cookie: cookieMatch === null ? null : (cookieMatch[1] ?? cookieMatch[2] ?? cookieMatch[3] ?? null),
    insecure: /(^|\s)-k(\s|$)|--insecure/.test(t),
    followRedirect: /(^|\s)-L(\s|$)|--location/.test(t),
  }
}

/**
 * Synthesize an HTTP message that can be pasted into Yakit Repeater.
 * @param options - `{ url, method, data, headers, cookie, insecure, followRedirect }`
 * @returns the message text, or null when the information is insufficient.
 */
function buildHttpRequest(options = {}) {
  const target = parseTarget(options.url)
  if (target === null) return null
  const scheme = target.scheme || 'http'
  /* an IPv6 Host header requires brackets (RFC 3986), otherwise the header is illegal */
  const hostText = target.ipv6 ? '[' + target.host + ']' : target.host
  const defaultPort = scheme === 'https' ? 443 : 80
  const hostHeader = (target.port !== null && target.port !== defaultPort)
    ? hostText + ':' + target.port
    : hostText
  const path = options.path !== undefined && options.path !== null && options.path !== ''
    ? options.path
    : (target.path || '/')
  const method = String(options.method || (options.data === undefined || options.data === null ? 'GET' : 'POST')).toUpperCase()
  const lines = [method + ' ' + path + ' HTTP/1.1', 'Host: ' + hostHeader]
  const headers = Array.isArray(options.headers) ? options.headers.slice() : []
  const hasHeader = (name) => headers.some((h) => String(h).toLowerCase().startsWith(name.toLowerCase() + ':'))
  if (!hasHeader('User-Agent')) headers.push('User-Agent: Mozilla/5.0')
  if (!hasHeader('Accept')) headers.push('Accept: */*')
  if (options.cookie && !hasHeader('Cookie')) headers.push('Cookie: ' + options.cookie)
  const body = options.data === undefined || options.data === null ? '' : String(options.data)
  if (body !== '' && !hasHeader('Content-Type')) {
    headers.push(/^\{.*\}$/.test(body.trim()) ? 'Content-Type: application/json' : 'Content-Type: application/x-www-form-urlencoded')
  }
  if (body !== '' && !hasHeader('Content-Length')) headers.push('Content-Length: ' + Buffer.byteLength(body, 'utf8'))
  if (!hasHeader('Connection')) headers.push('Connection: close')
  return [lines[0], ...headers, '', body].join('\r\n')
}

/**
 * Synthesize a replay command that "runs straight in the terminal".
 * Prefer the real curl command (kept as-is, most trustworthy); otherwise build one from the
 * URL/method.
 */
function buildCurlCommand(options = {}) {
  const raw = String(options.tool || '').trim()
  if (commandKind(raw) === 'curl') return raw          /* emit the real command as-is, do not touch it */
  const target = parseTarget(options.url)
  if (target === null) return null
  const scheme = target.scheme || 'http'
  const hostText = target.ipv6 ? '[' + target.host + ']' : target.host
  const defaultPort = scheme === 'https' ? 443 : 80
  const hostPart = target.port !== null && target.port !== defaultPort
    ? hostText + ':' + target.port
    : hostText
  const url = scheme + '://' + hostPart + (options.path || target.path || '/')
  const parts = ['curl -i -s' + (options.insecure ? ' -k' : '') + (options.followRedirect ? ' -L' : '')]
  if (options.method && String(options.method).toUpperCase() !== 'GET') parts.push('-X ' + String(options.method).toUpperCase())
  if (options.cookie) parts.push("-b '" + options.cookie + "'")
  if (options.data !== undefined && options.data !== null && options.data !== '') parts.push("-d '" + String(options.data).replace(/'/g, "'\\''") + "'")
  parts.push("'" + url + "'")
  return parts.join(' ')
}

/**
 * Fill the placeholders of an action template with **the information this score item has already
 * recorded**.
 *
 * Why it is worth doing: templates for score items such as database / terminal / tunnel look like
 *   `mysql -h <host> -u <user> -p -e "..."`
 * and this score item already knows the host (target) and the account (the mounted credential).
 * Filling in the known parts means the frontline can run it the moment they get the report; the
 * placeholders left unfilled **stay as they are and are reported honestly** — no guessing.
 *
 * @param template - a command template containing `<placeholder>`s.
 * @param values - known values such as `{ host, port, user, pass, url, listen }`.
 * @returns `{ cmd, filled, remaining }`: the filled command + what was filled + which placeholders remain.
 */
function fillTemplate(template, values = {}) {
  let cmd = String(template || '')
  const filled = []
  const table = [
    [/<host>/gi, values.host],
    [/<ip>/gi, values.host],
    [/<port>/gi, values.port],
    [/<user(name)?>/gi, values.user],
    // i18n: escaped host-language matcher (behavior unchanged)
    [/<\u8d26\u53f7>/g, values.user],
    [/<\u7528\u6237\u540d>/g, values.user],
    [/<pass(word)?>/gi, values.pass],
    [/<\u53e3\u4ee4>/g, values.pass],
    [/<\u5bc6\u94a5>/g, values.pass],
    [/<pwd>/gi, values.pass],
    [/<url>/gi, values.url],
    [/<\u57df\u540d>/g, values.host],
    [/<\u76ee\u6807IP>/g, values.host],
    [/<\u5185\u7f51IP>/g, values.host],
    [/<\u7aef\u53e3>/g, values.port],
    [/<listen\u7aef\u53e3>/g, values.port],
    [/<u>/g, values.user],
    [/<p>/g, values.pass],
  ]
  for (const [re, value] of table) {
    if (value === undefined || value === null || String(value) === '') continue
    const needle = new RegExp(re.source, re.flags.replace('g', ''))
    if (!needle.test(cmd)) continue
    cmd = cmd.replace(new RegExp(re.source, re.flags), String(value))
    /* record what was filled — the report must say so honestly (the template was changed, and
       readers need to know which parts were added) */
    filled.push(re.source.replace(/[\\<>?()/]|gi$/g, '') + ' → ' + String(value))
  }
  const remaining = Array.from(new Set(Array.from(cmd.matchAll(/<[^>\s]{1,24}>/g)).map((m) => m[0])))
  return { cmd, filled, remaining }
}

export { parseTarget, commandKind, parseCurl, buildHttpRequest, buildCurlCommand, fillTemplate }
