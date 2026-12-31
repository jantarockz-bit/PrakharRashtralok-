# Security Summary

**Reviewed Files**: 14  
**Issues Resolved**: 5

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Exposed API Keys | `src/config/blogger.js`, `src/components/VideoSectionReact.jsx`, `src/firebase.js`, `index.html` | 4, 87, 7, 271 | Google Blogger, YouTube, and Firebase API keys were hardcoded in client-side files and legacy root scripts pushed to GitHub. | High | Fixed | Removed all literal API keys from tracked files, deleted legacy root scripts containing old keys, moved Blogger/YouTube fetching behind `/api/*` backend routes with `process.env` support and zero-key public feed fallbacks, and switched Firebase config to `VITE_FIREBASE_*` environment variables. |
| Key Rotation & Git History | External (Google Cloud Console / GitHub) | — | Previously pushed Google API keys remain in earlier Git commit history until rotated. | High | Needs Follow-Up | Rotate/delete the previously pushed API keys in Google Cloud Console and add HTTP referrer or API restrictions to any newly generated keys. |
| Article & E-Paper HTML Injection | `src/components/articleView.js`, `src/components/EPaperReact.jsx` | 71, 210 | Article HTML was injected directly and embedded `<script>` tags from post content were re-executed. | High | Fixed | Sanitized rendered HTML with `DOMPurify` (`sanitizeRichHtml`) and removed the arbitrary `<script>` execution loop while preserving official social embed SDKs. |
| Unescaped Profile & Poll Text | `src/components/sideDrawer.js`, `src/components/profilePopup.js`, `src/components/pollWidget.js` | 130, 91, 40 | User profile fields and poll text were interpolated directly into HTML strings. | Medium | Fixed | Escaped rendered text with `escapeHtml` and validated avatar URLs with `sanitizeSafeUrl` (`http:` / `https:` only). |
| Vulnerable Dependencies | `package.json` | 20–29 | Installed versions of `dompurify`, `vite`, and `express` had known security advisories. | High | Fixed | Upgraded to `dompurify@^3.5.2`, `vite@^6.4.6`, and `express@^4.22.3`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Key Isolation | `server.ts`, `src/utils/feedProxy.js`, `api/*` | Optional Google API keys are read strictly on the server from `process.env` and never bundled into client JavaScript; public Blogger JSON & YouTube Atom feeds provide zero-key live fallback. |
| Parameter Validation | `server.ts`, `src/utils/feedProxy.js` | Article IDs passed to `/api/blogger/posts/:postId` must match `^[a-zA-Z0-9_-]{1,64}$` (`isValidPostId`) before constructing upstream requests. |
| Rich Content Sanitization | `src/utils/sanitize.js`, `src/components/articleView.js`, `src/components/EPaperReact.jsx` | Untrusted HTML is sanitized via `DOMPurify` (`3.5.2`) with scripts, event handlers, and `javascript:` URLs stripped. |

---

## PoC Verification

### 1. Secret Removal & API Route Parameter Validation

#### Summary
| Field | Value |
|---|---|
| Issue Type | Exposed API Keys & Unvalidated Path Parameter |
| Impact | High |
| Affected File | `server.ts`, `src/utils/feedProxy.js:11` |
| Test Scenario | Repository-wide scan for Google API keys + `GET /api/blogger/posts/bad..id` |

#### How It Was Fixed
Removed all literal `AIzaSy...` keys from client/HTML/config files, deleted legacy scratch scripts containing old keys, and routed Blogger and YouTube requests through backend `/api/*` handlers that validate `postId` with `isValidPostId`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `GET /api/blogger/posts/bad..id` arrives at `server.ts:69` | Request enters route handler |
| 2 | `isValidPostId("bad..id")` checks `^[a-zA-Z0-9_-]{1,64}$` in `src/utils/feedProxy.js:6` | Returns `false` |
| 3 | Route returns `res.status(400).json({ error: 'Invalid postId' })` | **Handled Safely** (HTTP `400`, upstream never called) |

#### Conclusion
**Fix Verified** - No Google API key literals exist anywhere in the codebase (`ZERO_EXPOSED_KEYS`), and malformed post IDs are rejected before making any upstream request.

---

### 2. HTML & URL Injection Prevention in Article and Profile Views

#### Summary
| Field | Value |
|---|---|
| Issue Type | Cross-Site Scripting (XSS) |
| Impact | High |
| Affected File | `src/components/articleView.js:71`, `src/utils/sanitize.js:14` |
| Test Scenario | `<img src=x onerror=alert(1)>` and `javascript:alert(1)` passed to sanitization utilities |

#### How It Was Fixed
Added `DOMPurify` sanitization (`sanitizeRichHtml`) around rendered article/E-Paper HTML, removed raw `<script>` tag re-execution, and applied `escapeHtml` and `sanitizeSafeUrl` to user profile and poll strings.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Payload `<img src=x onerror=alert(1)>` or `javascript:alert(1)` enters `sanitizeRichHtml` / `escapeHtml` / `sanitizeSafeUrl` | Input enters sanitizer |
| 2 | `DOMPurify.sanitize(...)` strips event attributes/scripts; `escapeHtml` converts `<`/`>` to entities; `sanitizeSafeUrl` blocks non-`http(s)` protocols | Script execution and `javascript:` URI blocked |
| 3 | Safe markup or empty fallback returned to DOM | **Handled Safely** |

#### Conclusion
**Fix Verified** - Unit tests and live browser inspection confirm payloads are neutralized while legitimate article photos, headings, and YouTube embeds render properly.
