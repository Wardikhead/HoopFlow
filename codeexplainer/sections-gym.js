/* HoopFlow security explainer — the Debug gym challenge set.
   Each challenge is built from the real source in src/. `context` is a read-only
   excerpt of where the code lives, `starter` is what the editor begins with, and
   `solution` is the reference answer. `checks` are small, forgiving tests run
   against the learner's code after squash(): comments removed and whitespace
   collapsed, so formatting never decides a pass. `mustNot` are the mistakes the
   buggy version made; they have to be gone before a card counts as solved. */

const GYM_CHALLENGES = [
  {
    id: 'throttle-key',
    step: '01',
    kind: 'fill',
    level: 'Warm-up',
    xp: 10,
    title: 'The bucket that never fills',
    file: 'src/app/Http/Controllers/AuthController.php',
    line: 178,
    symptom:
      'Marcus fat-fingers his password five times, waits a minute, and the sixth guess goes straight through. The limiter is counting — just not where you think. "Coach.Marcus@hoopflow.ph" and "coach.marcus@hoopflow.ph" land in two different buckets.',
    task:
      'Write the throttleKey() return statement. One bucket per email + client IP, and a change of case or a stray space must not open a second bucket.',
    context: String.raw`$throttleKey = $this->throttleKey($request);
$maxAttempts = max(1, (int) config('auth.login.max_attempts', 5));

if (RateLimiter::tooManyAttempts($throttleKey, $maxAttempts)) {
    $seconds = RateLimiter::availableIn($throttleKey);

    return back()->withErrors(['email' => "Try again in {$seconds} seconds."]);
}

// ← your line goes here`,
    editorPlaceholder: 'return ...',
    starter: '',
    checks: [
      {
        label: 'The key is transliterated before it is used',
        test: /Str::transliterate\s*\(/i,
        hint: 'Transliteration keeps two visually different strings from becoming two keys.',
      },
      {
        label: 'The email is lowercased',
        test: /Str::lower\s*\(/i,
        hint: 'Lowercase the email so casing cannot create a second bucket.',
      },
      {
        label: 'The email comes from the request',
        test: /(\$request\s*->\s*input\s*\(\s*['"]email['"]\s*\)|->\s*email\b)/,
        hint: 'Read the normalized email out of the request input.',
      },
      {
        label: 'The client IP is part of the key',
        test: /->\s*ip\s*\(\s*\)/,
        hint: 'Append $request->ip() so one email from one network is one bucket.',
      },
      {
        label: 'Email and IP are joined with a pipe',
        test: /'\s*\|\s*'/,
        hint: "Concatenate the two parts with the literal '|' separator.",
      },
    ],
    mustNot: [],
    hints: [
      'Read the call site first: the controller asks one helper for a string and hands it to RateLimiter. The helper gets the email and the IP, normalizes both, and joins them.',
      'The email was already lowercased and trimmed before validation. The key still lowercases it, because the helper is called from more than one place.',
      'The shape is Str::transliterate( Str::lower($email) . \'|\' . $request->ip() ) — and nothing else.',
    ],
    solution: String.raw`return Str::transliterate(
    Str::lower((string) $request->input('email')).'|'.$request->ip()
);`,
    notes: [
      'Trimming and lowercasing happen before validation, so the same inbox is one account and one throttle bucket.',
      'The IP is in the key, so an attacker cannot lock a victim out globally by burning tries from one machine.',
      'The count only goes up on failure; success clears the key.',
    ],
    win: 'You rebuilt the exact key the limiter uses. That is the line to check whenever a lockout feels wrong.',
  },

  {
    id: 'fingerprint-store',
    step: '02',
    kind: 'fix',
    level: 'Warm-up',
    xp: 15,
    title: 'The guard that bounces every request',
    file: 'src/app/Http/Controllers/AuthController.php',
    line: 191,
    symptom:
      'You added a second sign-in path. Everyone who uses it is told "Your session ended for security reasons" on the very next page load — signed out before they can click anything.',
    task:
      'Repair the stored fingerprint so it matches what VerifySessionFingerprint compares. Keep the last_activity line exactly as it is.',
    context: String.raw`// VerifySessionFingerprint, every later request:
$fingerprint = hash('sha256', (string) $request->userAgent());
$stored = $request->session()->get('auth.fingerprint');`,
    editorPlaceholder: '',
    starter: String.raw`$request->session()->put([
    'auth.fingerprint' => (string) $request->userAgent(),
    'auth.last_activity' => time(),
]);`,
    checks: [
      {
        label: 'The stored value is a SHA-256 digest',
        test: /hash\s*\(\s*['"]sha256['"]/i,
        hint: "The guard compares against hash('sha256', ...). Store the same kind of value.",
      },
      {
        label: 'It still uses the browser user-agent',
        test: /->\s*userAgent\s*\(\s*\)/,
        hint: 'The user-agent is the input to the hash, not the thing you store.',
      },
      {
        label: 'The session still gets auth.fingerprint',
        test: /['"]auth\.fingerprint['"]\s*=>/,
        hint: 'Keep the same session key; only the value changes.',
      },
    ],
    mustNot: [
      {
        label: 'The raw user-agent is no longer stored',
        test: /['"]auth\.fingerprint['"]\s*=>\s*\(\s*string\s*\)\s*\$request\s*->\s*userAgent\s*\(\s*\)/,
        hint: 'Storing the raw string and comparing it to a digest is why every request bounces.',
      },
    ],
    hints: [
      'Read the two lines in the read-only snippet. The guard always compares a digest, never the raw header.',
      'Same key, hashed value: the value side wants hash(\'sha256\', (string) $request->userAgent()).',
    ],
    solution: String.raw`$request->session()->put([
    'auth.fingerprint' => hash('sha256', (string) $request->userAgent()),
    'auth.last_activity' => time(),
]);`,
    notes: [
      'The write path and the read path must agree on the shape, or every request looks like a stolen cookie.',
      'Only the hash is stored, so the session table never holds a raw browser string.',
      'last_activity seeds the idle-timeout guard that runs next.',
    ],
    win: 'Two lines, one shape. This is the classic "guard fires on a healthy session" bug, and now you know its smell.',
  },

  {
    id: 'cookie-flags',
    step: '03',
    kind: 'fill',
    level: 'Warm-up',
    xp: 10,
    title: 'Three flags between XSS and a session',
    file: 'src/config/session.php',
    line: 174,
    symptom:
      'The app is deployed behind HTTPS. A reviewer opens the console, types document.cookie, and reads the session cookie. A cross-site form post also arrives with the cookie attached.',
    task:
      'Write the three hardened config lines: secure (HTTPS-only in production), http_only (unreadable from JavaScript), same_site (lax).',
    context: String.raw`'driver' => env('SESSION_DRIVER', 'database'),
'encrypt' => env('SESSION_ENCRYPT', true),

// ← your three lines go here

'serialization' => 'json',`,
    editorPlaceholder: "'secure' => ...,\n'http_only' => ...,\n'same_site' => ...,",
    starter: '',
    checks: [
      {
        label: 'secure reads SESSION_SECURE_COOKIE',
        test: /['"]secure['"]\s*=>\s*env\s*\(\s*['"]SESSION_SECURE_COOKIE['"]/i,
        hint: 'Let an env var override it, but give it a safe default.',
      },
      {
        label: 'secure defaults to on in production',
        test: /(APP_ENV['"]\s*,\s*['"]production['"]\s*\)\s*===\s*['"]production['"]|app\s*\(\s*\)\s*->\s*isProduction\s*\(\s*\))/,
        hint: "Unset APP_ENV should count as production, so the strict case is the accidental one: env('APP_ENV', 'production') === 'production'.",
      },
      {
        label: 'http_only is true, and not configurable',
        test: /['"]http_only['"]\s*=>\s*true/,
        hint: 'Hard-code true. No deployment should be able to expose the cookie to document.cookie.',
      },
      {
        label: 'same_site defaults to lax',
        test: /['"]same_site['"]\s*=>\s*(\(\s*['"]lax['"]|env\s*\(\s*['"]SESSION_SAME_SITE['"]\s*,\s*['"]lax['"]\s*\))/,
        hint: "lax keeps normal top-level links working while staying off cross-site POSTs: env('SESSION_SAME_SITE', 'lax').",
      },
    ],
    mustNot: [
      {
        label: 'http_only is not false',
        test: /['"]http_only['"]\s*=>\s*false/,
        hint: 'false hands the cookie to any script on the page.',
      },
      {
        label: 'same_site is not null',
        test: /['"]same_site['"]\s*=>\s*null/,
        hint: 'null means the browser sends the cookie on cross-site requests again.',
      },
    ],
    hints: [
      'Three properties, three different jobs: transport (secure), script access (http_only), cross-site sends (same_site).',
      'secure is the only one with a conditional default; http_only is a hard true; same_site is a lax default.',
    ],
    solution: String.raw`'secure' => env('SESSION_SECURE_COOKIE', env('APP_ENV', 'production') === 'production'),
'http_only' => true,
'same_site' => env('SESSION_SAME_SITE', 'lax'),`,
    notes: [
      'encrypt is already true, so the session payload is encrypted before it is written anywhere.',
      'The driver is database, which is what lets SessionRegistry list and revoke rows.',
      'serialization json removes the PHP object gadget-chain class of attack.',
    ],
    win: 'You just set the defaults that stop cookie theft, script reads, and cross-site posts without anyone having to remember them.',
  },

  {
    id: 'active-guard',
    step: '04',
    kind: 'fill',
    level: 'Field fix',
    xp: 20,
    title: 'The suspension that never landed',
    file: 'src/app/Http/Middleware/EnsureUserIsActive.php',
    line: 23,
    symptom:
      'An organizer suspends a coach in the middle of a tournament. The coach still has the app open in another tab, clicks into My Team, and keeps editing the roster.',
    task:
      'Write the guard: read the signed-in user, stop an inactive account, and destroy the session before anything else runs. Skip the JSON/redirect split — just the check and the teardown.',
    context: String.raw`public function handle(Request $request, Closure $next): Response|RedirectResponse
{
    // ← your guard goes here

    return $next($request);
}`,
    editorPlaceholder: '$user = ...',
    starter: '',
    checks: [
      {
        label: 'It reads the current user from the request',
        test: /(\$request\s*->\s*user\s*\(\s*\)|auth\s*\(\s*\)\s*->\s*user\s*\(\s*\))/,
        hint: 'Start with $user = $request->user(). A guest has no user, so the guard must not trip on null.',
      },
      {
        label: 'Only an inactive user is stopped',
        test: /(!\s*\$user\s*->\s*isActive\s*\(\s*\)|\$user\s*->\s*isActive\s*\(\s*\)\s*===?\s*false)/,
        hint: 'isActive() is the single source of truth for what the status string means. Negate it.',
      },
      {
        label: 'The signed-in user is logged out',
        test: /logout\s*\(\s*\)/,
        hint: "Auth::guard('web')->logout() clears the guard for the rest of the request.",
      },
      {
        label: 'The session data is invalidated',
        test: /->\s*invalidate\s*\(\s*\)/,
        hint: 'invalidate() flushes the payload and issues a new ID, so the old cookie maps to nothing.',
      },
      {
        label: 'The CSRF token is rotated',
        test: /->\s*regenerateToken\s*\(\s*\)/,
        hint: 'regenerateToken() stops a token captured before the suspension from being replayed.',
      },
    ],
    mustNot: [],
    hints: [
      'The whole guard is one condition: the user exists and isActive() is false.',
      'The teardown is always the same three calls in this codebase: logout, invalidate, regenerateToken.',
    ],
    solution: String.raw`$user = $request->user();

if ($user !== null && ! $user->isActive()) {
    Auth::guard('web')->logout();

    $request->session()->invalidate();
    $request->session()->regenerateToken();

    // then return the 403 JSON or the redirect to login
}`,
    notes: [
      'It is appended to the web group, so every web request passes through it — including Livewire updates.',
      'status is read from the database on each request, which is the cost of making suspension immediate.',
      'Auth::attempt also filters status = active, so a suspended account cannot get a new session either.',
    ],
    win: 'Suspension now lands on the next click, not the next sign-in. That is the difference this guard buys.',
  },

  {
    id: 'constant-time',
    step: '05',
    kind: 'fix',
    level: 'Field fix',
    xp: 20,
    title: 'A comparison that whispers',
    file: 'src/app/Http/Middleware/VerifySessionFingerprint.php',
    line: 23,
    symptom:
      'The guard rejects the right requests, but review blocks the merge. The digest comparison exits on the first different byte, which leaks how much of a guessed hash was right — and the branch forgets to rotate the CSRF token.',
    task:
      'Rewrite the mismatch branch: compare the two digests in constant time, and make the teardown complete.',
    context: String.raw`$stored = $request->session()->get('auth.fingerprint');

// ← repair the branch below`,
    editorPlaceholder: '',
    starter: String.raw`if ($stored !== $fingerprint) {
    Auth::guard('web')->logout();

    $request->session()->invalidate();

    return redirect()->route('login')->withErrors([
        'email' => 'Your session ended for security reasons.',
    ]);
}`,
    checks: [
      {
        label: 'The comparison is constant-time',
        test: /hash_equals\s*\(\s*\$stored\s*,\s*\$fingerprint\s*\)|hash_equals\s*\(\s*\$fingerprint\s*,\s*\$stored\s*\)/,
        hint: 'hash_equals($known, $candidate) never short-circuits, so timing reveals nothing.',
      },
      {
        label: 'The session is invalidated',
        test: /->\s*invalidate\s*\(\s*\)/,
        hint: 'invalidate() is what actually kills the session row; the redirect is only the message.',
      },
      {
        label: 'The CSRF token is rotated',
        test: /->\s*regenerateToken\s*\(\s*\)/,
        hint: 'Rotate the token too, or a captured one survives the teardown.',
      },
    ],
    mustNot: [
      {
        label: 'No direct digest comparison is left',
        test: /\$stored\s*[!=]==?\s*\$fingerprint/,
        hint: 'Any === / !== / == / != on the two digests still leaks timing and can be swapped for hash_equals().',
      },
    ],
    hints: [
      'Two digests, one function. Replace the operator with a call that takes both values.',
      'The teardown in this codebase is three calls; this branch only has two of them.',
    ],
    solution: String.raw`if (! hash_equals($stored, $fingerprint)) {
    Auth::guard('web')->logout();

    $request->session()->invalidate();
    $request->session()->regenerateToken();

    return redirect()->route('login')->withErrors([
        'email' => 'Your session ended for security reasons.',
    ]);
}`,
    notes: [
      'hash_equals() compares in constant time, so the number of matching leading characters is not observable.',
      'invalidate() destroys the payload and rotates the session ID; regenerateToken() replaces the CSRF token.',
      'The JSON/Livewire branch returns 401 for the same reason: a fetch() cannot usefully follow an HTML redirect.',
    ],
    win: 'Same behaviour, no timing side channel, and a teardown that actually finishes the job.',
  },

  {
    id: 'livewire-gate',
    step: '06',
    kind: 'write',
    level: 'Field fix',
    xp: 25,
    title: 'The gate Livewire walks around',
    file: 'src/app/Livewire/SecureComponent.php',
    line: 9,
    symptom:
      'A fan account crafts a POST to /livewire/update for PaymentsIndex. The page route says role:organizer, and the fan should be blocked — but the component renders with the fee totals on screen.',
    task:
      'Write boot(): resolve the user, then fail closed with abort_unless() unless they are signed in, active, and hold one of allowedRoles().',
    context: String.raw`abstract class SecureComponent extends Component
{
    abstract protected function allowedRoles(): array;

    public function boot(): void
    {
        // ← your gate goes here
    }
}`,
    editorPlaceholder: '$user = auth()->user();\n\nabort_unless(...);',
    starter: '',
    checks: [
      {
        label: 'It resolves the signed-in user',
        test: /(auth\s*\(\s*\)\s*->\s*user\s*\(\s*\)|\$request\s*->\s*user\s*\(\s*\))/,
        hint: 'auth()->user() is the same user the page route saw; it is just resolved again here.',
      },
      {
        label: 'It fails closed with abort_unless()',
        test: /abort_unless\s*\(/,
        hint: 'abort_unless(condition, 403) aborts when the condition is false. That is the whole gate.',
      },
      {
        label: 'An inactive account fails the gate',
        test: /->\s*isActive\s*\(\s*\)/,
        hint: 'A suspended user must fail here too, even if their session is still alive.',
      },
      {
        label: 'The role allow-list is enforced',
        test: /->\s*hasAnyRole\s*\(/,
        hint: 'The component declares who may in allowedRoles(); check it with hasAnyRole().',
      },
      {
        label: 'The spread operator passes the whole list',
        test: /allowedRoles\s*\(\s*\)/,
        hint: 'hasAnyRole(...$this->allowedRoles()) sends every allowed key as one argument list.',
      },
      {
        label: 'The abort status is 403',
        test: /\b403\b/,
        hint: 'Forbidden, not 404 and not 500.',
      },
    ],
    mustNot: [],
    hints: [
      'boot() runs on the first render and again on every Livewire request. That repetition is the point.',
      'One expression: $user !== null && $user->isActive() && $user->hasAnyRole(...$this->allowedRoles()), passed to abort_unless with 403.',
      'Keep the && chain short-circuiting: a guest must not reach isActive().',
    ],
    solution: String.raw`$user = auth()->user();

abort_unless(
    $user !== null
        && $user->isActive()
        && $user->hasAnyRole(...$this->allowedRoles()),
    403,
);`,
    notes: [
      'A Livewire update is a POST to /livewire/update and never re-runs the page route, so the route middleware is not enough.',
      'Because boot() runs on every component request, the decision is repeated instead of inherited from the page load.',
      'The nested && short-circuits, so a guest never reaches isActive() and gets the same 403.',
    ],
    win: 'You closed the exact gap that route middleware cannot see. This is the one to remember when a component "should" be protected.',
  },

  {
    id: 'seed-order',
    step: '07',
    kind: 'write',
    level: 'Boss',
    xp: 30,
    title: 'Seeds that meet too early',
    file: 'src/app/Services/Bracket/SeedOrder.php',
    line: 12,
    symptom:
      'A 16-team bracket puts seed 1 straight up against seed 2 in round one. The seeding looks shuffled rather than spread, and the top seeds knock each other out on day one.',
    task:
      'Write the while-loop body that grows the order from [1, 2] to the full bracket size, pairing every existing seed with its mirror.',
    context: String.raw`public static function forSize(int $size): array
{
    if ($size < 2 || ($size & ($size - 1)) !== 0) {
        throw new \InvalidArgumentException('Bracket size must be a power of two.');
    }

    $order = [1, 2];

    while (count($order) < $size) {
        // ← your loop body
    }

    return $order;
}`,
    editorPlaceholder: '$complement = ...;\n\nforeach (...) { ... }',
    starter: '',
    checks: [
      {
        label: 'Each pass works out the mirror total',
        test: /\$complement\s*=\s*count\s*\(\s*\$order\s*\)\s*\*\s*2\s*\+\s*1/,
        hint: 'The mirror total for a list of n seeds is 2n + 1: 1 becomes n*2, n becomes n+1.',
      },
      {
        label: 'It walks the existing order',
        test: /foreach\s*\(\s*\$order\s+as\s+\$seed\s*\)/,
        hint: 'Foreach over $order, binding each value as $seed.',
      },
      {
        label: 'It keeps the seed itself',
        test: /\$next\s*\[\s*\]\s*=\s*\$seed\s*;/,
        hint: 'Push the seed first, unchanged, so the existing order is preserved.',
      },
      {
        label: 'It appends the mirror seed',
        test: /\$next\s*\[\s*\]\s*=\s*\$complement\s*-\s*\$seed/,
        hint: 'The mirror is complement - seed. For n = 2: 1 ↔ 4, 2 ↔ 3.',
      },
      {
        label: 'The new list replaces the old one',
        test: /\$order\s*=\s*\$next\s*;/,
        hint: 'Assign $next back to $order inside the while loop, or the loop never grows.',
      },
    ],
    mustNot: [],
    hints: [
      'Start at [1, 2]. With two seeds the complement is 5, so the next order is [1, 4, 2, 3].',
      'Every pass doubles the list, so each existing seed needs exactly two pushes: itself, then its mirror.',
      'The result for 8 is 1, 8, 4, 5, 2, 7, 3, 6 — the best seeds are pushed as far apart as possible.',
    ],
    solution: String.raw`$complement = count($order) * 2 + 1;
$next = [];

foreach ($order as $seed) {
    $next[] = $seed;
    $next[] = $complement - $seed;
}

$order = $next;`,
    notes: [
      'The power-of-two guard rejects any size where the pairing would not close evenly.',
      'Because the order is computed instead of hand-written, 4, 8, 16, and 32-team brackets all come from the same loop.',
      'persistPlan() reads this order and writes one bracket slot per side, so a wrong order here shows up as a wrong first-round matchup.',
    ],
    win: 'You wrote the seed spread that every bracket, schedule, and playoff cut is built on. Trace any odd first-round matchup back to this loop.',
  },

  {
    id: 'tiebreak-order',
    step: '08',
    kind: 'fix',
    level: 'Boss',
    xp: 30,
    title: 'The tiebreak that wins the wrong way',
    file: 'src/app/Services/StandingsService.php',
    line: 154,
    symptom:
      'Two teams finish 3–1. Yesterday the Vipers beat the Sharks head-to-head, but the table still shows the Sharks above them. A bigger point differential decided it.',
    task:
      'Reorder the sort keys so head-to-head is decided first, then differential, then points scored, then the better (lower) seed.',
    context: String.raw`// only teams with the same win count reach this closure
return $group->sort(function (array $a, array $b) use ($headToHead): int {
    // ← reorder the two key arrays
})->values();`,
    editorPlaceholder: '',
    starter: String.raw`return $group->sort(function (array $a, array $b) use ($headToHead): int {
    return [
        $b['point_diff'],
        $b['points_for'],
        $headToHead[$b['team_id']],
        $a['seed'] ?? PHP_INT_MAX,
    ] <=> [
        $a['point_diff'],
        $a['points_for'],
        $headToHead[$a['team_id']],
        $b['seed'] ?? PHP_INT_MAX,
    ];
})->values();`,
    checks: [
      {
        label: 'Head-to-head is the first key',
        test: /\[\s*\$headToHead\s*\[\s*\$\w\s*\[\s*['"]team_id['"]\s*\]\s*\]\s*,\s*\$\w\s*\[\s*['"]point_diff['"]\s*\]/,
        hint: 'The first array must start with headToHead, then point_diff. Move it to the front of both arrays.',
      },
      {
        label: 'It still compares the arrays element by element',
        test: /<=>/,
        hint: 'Keep the spaceship comparison; PHP compares the arrays key by key.',
      },
      {
        label: 'The better seed still wins the last tiebreak',
        test: /\$a\s*\[\s*['"]seed['"]\s*\]/,
        hint: 'seed stays last, and stays reversed: $a on the left, $b on the right.',
      },
    ],
    mustNot: [
      {
        label: 'The old differential-first order is gone',
        test: /\$b\s*\[\s*['"]point_diff['"]\s*\]\s*,\s*\$b\s*\[\s*['"]points_for['"]\s*\]\s*,\s*\$headToHead/,
        hint: 'This is the buggy order from the briefing: differential, then points, then head-to-head.',
      },
    ],
    hints: [
      'Only teams with the same win count reach this closure, which is why head-to-head is safe to use first.',
      'Move the headToHead entry to the top of both arrays and leave the rest in order.',
      'The b / a descending trick stays: $b on the left array, $a on the right. seed is the exception and stays inverted.',
    ],
    solution: String.raw`return $group->sort(function (array $a, array $b) use ($headToHead): int {
    return [
        $headToHead[$b['team_id']],
        $b['point_diff'],
        $b['points_for'],
        $a['seed'] ?? PHP_INT_MAX,
    ] <=> [
        $headToHead[$a['team_id']],
        $a['point_diff'],
        $a['points_for'],
        $b['seed'] ?? PHP_INT_MAX,
    ];
})->values();`,
    notes: [
      'The head-to-head map is keyed by team id and built from the same completed games, so it is one lookup per comparison.',
      '<=> compares arrays element by element, in order. Key order is the ranking policy.',
      'seed is reversed on purpose: a lower seed number is the better team, so the sort still puts it first.',
    ],
    win: 'Ranking policy lives in one key list. Now when a table looks wrong, you know exactly which line to read.',
  },

  {
    id: 'bound-parameter',
    step: '09',
    kind: 'fix',
    level: 'Boss',
    xp: 30,
    title: 'A quote that rewrites the query',
    file: 'src/app/Livewire/Coach/TeamRegister.php',
    line: 437,
    symptom:
      "A coach types Lakers' OR 1=1 -- as a team name. Instead of a normal validation message, the duplicate check says a team with that name already exists — for any name they try.",
    task:
      'Rewrite the duplicate check so the name travels as a bound parameter instead of being pasted into the SQL string.',
    context: String.raw`// the duplicate check runs before the registration is written
$duplicateName = Team::query()
    ->whereRaw(...)   // ← fix this
    ->whereHas('registrations', fn ($query) => $query->where('tournament_id', $tournament->id))
    ->exists();`,
    editorPlaceholder: '',
    starter: String.raw`$duplicateName = Team::query()
    ->whereRaw("LOWER(name) = '".mb_strtolower(trim($this->name))."'")
    ->whereHas('registrations', fn ($query) => $query->where('tournament_id', $tournament->id))
    ->exists();`,
    checks: [
      {
        label: 'The SQL keeps LOWER(name) and uses a ? placeholder',
        test: /whereRaw\s*\(\s*['"]\s*LOWER\s*\(\s*name\s*\)\s*=\s*\?\s*['"]/i,
        hint: "LOWER(name) is a constant function name and can stay in the SQL text; the value cannot. Use 'LOWER(name) = ?'.",
      },
      {
        label: 'The name is passed in the bindings array',
        test: /,\s*\[\s*mb_strtolower\s*\(/,
        hint: 'whereRaw takes a second argument: an array of values, one per placeholder.',
      },
      {
        label: 'The check is still scoped to this tournament',
        test: /whereHas\s*\(\s*['"]registrations['"]/,
        hint: 'Keep whereHas so the same team name can exist in two different events.',
      },
    ],
    mustNot: [
      {
        label: 'The name is no longer concatenated into the SQL',
        test: /['"]\s*\.\s*mb_strtolower/,
        hint: 'The dot before mb_strtolower() is the injection point. Move the call into the bindings array.',
      },
      {
        label: 'The name is not appended with a dot anywhere',
        test: /(\$this\s*->\s*name\s*\.\s*['"]|['"]\s*\.\s*\$this\s*->\s*name)/,
        hint: 'A string that ends or begins with a concatenated name is SQL text again.',
      },
    ],
    hints: [
      'A bound parameter is two things: a ? in the SQL string, and the value in the array that follows it.',
      "The repaired call is whereRaw('LOWER(name) = ?', [mb_strtolower(trim($this->name))]).",
    ],
    solution: String.raw`$duplicateName = Team::query()
    ->whereRaw('LOWER(name) = ?', [mb_strtolower(trim($this->name))])
    ->whereHas('registrations', fn ($query) => $query->where('tournament_id', $tournament->id))
    ->exists();`,
    notes: [
      'The database compares the bound value as data, so a quote, a comment marker, or OR 1=1 is just a strange team name.',
      'mb_strtolower() normalizes the input the same way the SQL LOWER() does, so the match is case-insensitive in both directions.',
      'The codebase rule behind this: raw SQL may contain constants, cast integers, or ? placeholders only.',
    ],
    win: 'That is the difference between a value and a command. Few bugs repay this habit as well as a stray quote inside SQL.',
  },
];
