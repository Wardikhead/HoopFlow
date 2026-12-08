/* HoopFlow security explainer — the guided path.
   Seven lessons in the order the application actually runs. Each one is
   grounded in the figures above it: `figures` are section ids, `terms` are
   glossary ids, and `practice` is a debug-gym challenge id. */

const LEARN_LESSONS = [
  {
    id: 'request-queue',
    step: '01',
    title: 'A request is a queue of guards',
    kicker: 'The shape of the whole app',
    time: '4 min',
    bigIdea: 'Every request walks the same eleven stops. The order is the security model.',
    story: [
      'Nothing in this app is protected by one clever check. A request passes a line of middleware, and each one can stop it, hand it on, or decorate the answer on the way back. Once you can picture that line, most files in src/ stop being a mystery: every one of them belongs to exactly one stop.',
      'The stadium analogy holds. Ticket check at the gate, bag check inside, seat check at the aisle. A guard never assumes the previous one did the job, because a failure at one gate must not become a free pass at the next.',
    ],
    look: [
      'src/bootstrap/app.php is the single registration point: append runs after the session exists, prepend wraps the whole group.',
      'SecurityHeaders calls $next($request) first and decorates the response afterwards, which is why redirects and error pages still get headers.',
      'The three session guards run in a fixed order: active account, fingerprint, idle timeout.',
      'Route middleware (auth, role:) is the page gate. Livewire repeats the check in boot() because an update never re-runs the route.',
    ],
    terms: ['middleware', 'middleware-order', 'defense-in-depth'],
    figures: ['pipeline', 'middleware-order'],
    practice: 'fingerprint-store',
    check: {
      question: 'Why must the session guards be appended instead of prepended?',
      options: [
        'Because append runs after Laravel has started the session',
        'Because prepend is measurably slower',
        'Because append also runs on Livewire updates',
      ],
      answer: 0,
      why: 'A guard that runs before the session middleware sees no session and no user, so it silently passes everything. Prepending would look protective and do nothing.',
    },
  },
  {
    id: 'identity',
    step: '02',
    title: 'Who are you? Passwords, hashing, and slowing the guesser',
    kicker: 'Sign-in, done properly',
    time: '5 min',
    bigIdea: 'Sign-in is three jobs: prove the password, store nothing reversible, and make guessing expensive.',
    story: [
      'A password is never stored. The model hashes it on assignment, so the database holds a one-way value that can only be compared, never read. That is why support cannot look up a password, and why the product has a reset flow instead of a recovery flow.',
      'The other half is cost. A correct password should succeed in milliseconds; a wrong one should be the first of only a few tries. The limiter checks a bucket keyed on the normalized email plus the client IP before the password is ever hashed, and every failure gets the same reply, so the form cannot be used to discover who has an account.',
    ],
    look: [
      'Str::lower(trim(...)) merges the email before validation, so case and spaces cannot create a second account or a second throttle bucket.',
      'tooManyAttempts() runs before Auth::attempt(); availableIn() gives the seconds left to show the user.',
      'Auth::attempt([...$credentials, \'status\' => \'active\']) makes a suspended account fail exactly like a wrong password.',
      '\u0027password\u0027 => \u0027hashed\u0027 in User::casts() covers registration, seeders, and password changes.',
    ],
    terms: ['password-hashing', 'salt', 'rate-limiting', 'enumeration', 'account-status'],
    figures: ['login-throttle', 'hashing', 'registration'],
    practice: 'throttle-key',
    check: {
      question: 'Why is status => active passed into Auth::attempt instead of checked afterwards?',
      options: [
        'So a suspended account fails through the same generic credential path',
        'Because passwords are stored in the status column',
        'To make the database query run faster',
      ],
      answer: 0,
      why: 'One path for both failures means the response cannot reveal whether the account exists or is suspended. A separate check would either leak that difference or add a second place to forget.',
    },
  },
  {
    id: 'sessions',
    step: '03',
    title: 'Sessions: one claim ticket, guarded three ways',
    kicker: 'Cookies, fixation, timeouts, revocation',
    time: '6 min',
    bigIdea: 'The cookie is an ID, not the user. Treat a copied ID as hostile.',
    story: [
      'After sign-in the browser holds a session ID. That ID is the whole ticket: whoever sends it is treated as you. So the app does three things at once. It makes the ticket hard to steal (HttpOnly, Secure, SameSite), hard to reuse somewhere else (a fingerprint), and short-lived when abandoned (an idle timeout).',
      'It also rotates the ID at the moments that matter. A new ID at sign-in kills fixation. Invalidate plus a new CSRF token at logout kills replay. The registry then turns all of this into something a user can see and act on: a list of devices with a sign-out-everywhere-else button.',
    ],
    look: [
      'session()->regenerate() on the login success branch; invalidate() and regenerateToken() on logout and in every guard teardown.',
      'hash_equals() compares the fingerprint and the current session ID, so a matching prefix does not leak through timing.',
      'EnforceSessionTimeout refreshes auth.last_activity, so the window slides. It is not an absolute lifetime.',
      'SessionRegistry only works because the driver is database and the cookie is encrypted and HttpOnly.',
    ],
    terms: ['session', 'session-id-regeneration', 'session-invalidation', 'session-fingerprint', 'idle-timeout', 'session-registry'],
    figures: ['logout', 'fingerprint', 'idle-timeout', 'session-registry', 'session-config'],
    practice: 'fingerprint-store',
    check: {
      question: 'A stolen cookie is replayed from another browser. Which layer notices first?',
      options: [
        'The user-agent fingerprint mismatch',
        'The password hash',
        'The CSRF token inside the page',
      ],
      answer: 0,
      why: 'The fingerprint is checked on the first request after the change, before a controller runs. Replaying a cookie does not require reading the page or its CSRF token at all.',
    },
  },
  {
    id: 'authorization',
    step: '04',
    title: 'Authorization: who may do what, on which request',
    kicker: 'Roles, routes, and the Livewire gap',
    time: '5 min',
    bigIdea: 'Authentication is who. Authorization is whether this request may touch this record.',
    story: [
      'Roles are stored once and checked through tiny helpers, so organizer means the same thing in a route, a component, and a test. The page gate is middleware on the route, which is cheap, declarative, and reviewable.',
      'The interesting part is the gap. A Livewire update is a POST to /livewire/update and does not re-run the page route. If the only check lived there, a forged update would walk straight past it. SecureComponent::boot() closes that hole by repeating the check on every component request, and abort_unless makes the default a rejection.',
    ],
    look: [
      'hasAnyRole(...$roles) turns the route string role:organizer,coach into one allow-list query.',
      'RoleMiddleware ends with abort(403), not a silent return, so there is no fall-through path.',
      'Every sensitive component declares allowedRoles() beside its own code, which makes the access surface greppable.',
      'A role check does not encode ownership. Per-record access still belongs in the query or a policy.',
    ],
    terms: ['authentication', 'authorization', 'rbac', 'fail-closed', 'livewire-boot'],
    figures: ['role-helpers', 'role-middleware', 'secure-component', 'component-declarations'],
    practice: 'livewire-gate',
    check: {
      question: 'A coach forges a Livewire update call. Which check actually stops it?',
      options: [
        'SecureComponent::boot() re-checks the role on the component request',
        'The route role: middleware, because it runs again',
        'Blade escaping',
      ],
      answer: 0,
      why: 'The page route never executes for a Livewire update. boot() is the check that is really on the path, which is exactly why it exists.',
    },
  },
  {
    id: 'untrusted-strings',
    step: '05',
    title: 'Never trust a string: escaping, binding, validating',
    kicker: 'Input in, output out',
    time: '6 min',
    bigIdea: 'The same input needs a different defence depending on where it is going.',
    story: [
      'Three defences get confused constantly. Validation decides whether a value may come in. Escaping encodes a value for the place it is going out. Binding sends a value beside the SQL instead of inside it. They are not interchangeable, and a missing one is not covered by the other two.',
      'The app shows each in its smallest form: an allow-list of roles and lengths, {{ }} which compiles to e(), and a whereRaw whose only variable part is a question mark. The CSP is a seatbelt around all of it, not a replacement for escaping, because Livewire and Alpine need inline script.',
    ],
    look: [
      '\u0027role\u0027 => [\u0027required\u0027, \u0027in:coach,fan\u0027] blocks a crafted POST from granting organizer.',
      '{{ $value }} is escaped. {!! !!} is the opt-out, and these views do not use it.',
      'whereRaw(\u0027LOWER(name) = ?\u0027, [...]) keeps constants and placeholders in the SQL, and the name in the bindings array.',
      'The test names a user <script>alert(1)</script> and asserts both that the raw tag is absent and that the escaped entities are present.',
    ],
    terms: ['input-validation', 'output-escaping', 'parameter-binding', 'sqli', 'xss', 'csp', 'trust-boundary'],
    figures: ['registration', 'blade-escaping', 'parameterized-query', 'headers'],
    practice: 'bound-parameter',
    check: {
      question: 'A name is stored safely in the database. Why can it still cause XSS on a page?',
      options: [
        'Because escaping has to happen at output, in the right context',
        'Because the database decodes HTML before returning it',
        'Because validation only runs once per account',
      ],
      answer: 0,
      why: 'Storage keeps the exact text. Safety depends on how that text is encoded when it is rendered into HTML, an attribute, a URL, or JavaScript. Storing it does not make it safe.',
    },
  },
  {
    id: 'tests',
    step: '06',
    title: 'Prove it: read the tests as claims',
    kicker: 'Six files, thirty-nine sentences',
    time: '4 min',
    bigIdea: 'A test is a claim the code cannot quietly stop making.',
    story: [
      'The six files under src/tests/Feature/Security are thirty-nine executable sentences about this document. Each test name is the claim; the body is the setup that makes the claim meaningful. Reading them in order is a second, faster pass over the whole security model.',
      'Two assertion styles are worth recognising. expect(...) states a property of a value. assertDontSee(raw, false) plus assertSee(escaped, false) proves a value was escaped rather than silently dropped. Both are stronger than "the page loaded".',
    ],
    look: [
      'AuthenticationHardeningTest — throttle, normalized email, generic rejection, session regeneration, one-way hash.',
      'SessionSecurityTest and SessionManagementTest — fingerprint mismatch, idle timeout, registry ordering, the CSRF-protected revoke form, hardened cookies.',
      'LivewireAuthorizationTest — organizer, coach, guest, and inactive cases against the component gate.',
      'InputOutputSecurityTest — escaped names, SQL metacharacters as text, escaped Livewire output, escaped URLs.',
      'RateLimitingTest — page, registration, Livewire update, and API limits.',
    ],
    terms: ['fail-closed', 'output-escaping', 'parameter-binding'],
    figures: ['hashing', 'blade-escaping', 'session-registry'],
    practice: 'cookie-flags',
    check: {
      question: 'What does assertDontSee(\'<script>\', false) prove on its own?',
      options: [
        'That the raw string is absent, which could also mean the value was dropped',
        'That the value was correctly escaped',
        'That the CSP blocked the script',
      ],
      answer: 0,
      why: 'Absence alone is ambiguous. Pairing it with assertSee of the escaped entities is what proves the value was rendered, and rendered safely.',
    },
  },
  {
    id: 'debug',
    step: '07',
    title: 'Debug it: symptom, layer, smallest fix',
    kicker: 'How to use the gym for real work',
    time: '5 min',
    bigIdea: 'Debugging is narrowing the pipeline, not reading every file.',
    story: [
      'Start from the symptom and turn it into a layer. Every request bounces is a guard, not a controller. The same team can be registered twice is a query, not Blade. Payments opens for a coach is an authorization gate. The pipeline order gives you a search direction before you open anything.',
      'Then read the smallest snippet that could cause it, form one sentence of hypothesis, and change one thing. If you cannot say what you expected to see, you are not debugging yet, you are editing. The gym exists to rehearse exactly this: a symptom, a file, a checklist, and a reason.',
    ],
    look: [
      'Reproduce first, then write one sentence: "I expect X because Y, and I see Z."',
      'Walk the request in order from bootstrap/app.php. The first layer that could produce the symptom is the suspect.',
      'Check the teardown paths: a guard that logs out should also invalidate and rotate the token, and JSON callers need a 401 rather than an HTML redirect.',
      'Prefer the cause over the symptom. Hiding a button is not a role check, and a comment is not a fix.',
    ],
    terms: ['middleware', 'defense-in-depth', 'fail-closed'],
    figures: ['pipeline', 'inactive', 'csrf-revocation'],
    practice: 'livewire-gate',
    check: {
      question: '"A suspended coach stays signed in until they log out." Where do you look first?',
      options: [
        'EnsureUserIsActive and its place in the guard registration',
        'The dashboard Blade template',
        'The password hash cost',
      ],
      answer: 0,
      why: 'Suspension is enforced on each request by the active-account guard. If it is missing from the append list, the open session is simply never checked.',
    },
  },
];

/* The one-screen summary under the lessons: attacker goal, the layer that
   stops it, and the figure to read. */
const LEARN_CHEATSHEET = [
  { goal: 'Guess a password', stop: 'Login limiter, then throttle:web', figure: 'login-throttle' },
  { goal: 'Replay a stolen cookie', stop: 'Fingerprint, then idle timeout', figure: 'fingerprint' },
  { goal: 'Plant a session ID', stop: 'regenerate() at sign-in', figure: 'logout' },
  { goal: 'Forge a Livewire call', stop: 'SecureComponent::boot()', figure: 'secure-component' },
  { goal: 'Inject markup', stop: 'Blade e(), then the CSP', figure: 'blade-escaping' },
  { goal: 'Rewrite a query', stop: 'A bound ? parameter', figure: 'parameterized-query' },
  { goal: 'Forge a cross-site POST', stop: 'CSRF token and SameSite', figure: 'csrf-revocation' },
  { goal: 'Keep working after suspension', stop: 'EnsureUserIsActive', figure: 'inactive' },
];
