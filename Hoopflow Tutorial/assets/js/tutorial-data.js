/* HoopFlow Tutorial — guide index used by the shell, search, and progress tracker. */
window.HOOPFLOW_TUTORIAL = {
  pages: [
    {
      id: 'home',
      href: 'index.html',
      nav: 'Overview',
      title: 'HoopFlow Tutorial',
      summary: 'Start here to learn HoopFlow: pick your role, read the sample data note, and follow step-by-step guides for organizers, coaches, and fans.',
      keywords: 'hoopflow tutorial docs home overview start help guide basketball tournament',
      steps: []
    },
    {
      id: 'start-here',
      href: 'start-here.html',
      nav: 'Sign in & accounts',
      role: 'Start here',
      title: 'Sign in & accounts',
      summary: 'Open HoopFlow, create an account, sign in, reset a password, and learn the shared workspace layout.',
      keywords: 'start here account sign in sign up register password login first time new user navigation',
      steps: [
        { id: 'step-1', title: 'Open HoopFlow', summary: 'Open the HoopFlow web address in a modern browser and land on the public home page.', keywords: 'open browser url landing home page start' },
        { id: 'step-2', title: 'Create your account', summary: 'Self-register as a Coach or Fan with your name, email, and password, then open your dashboard.', keywords: 'create account sign up register coach fan name email password' },
        { id: 'step-3', title: 'Sign in', summary: 'Sign in with your email and password to reach the dashboard that matches your role.', keywords: 'sign in login email password organizer coach fan account' },
        { id: 'step-4', title: 'Reset a forgotten password', summary: 'Request a password reset link by email and set a new password.', keywords: 'forgot password reset email link new password' },
        { id: 'step-5', title: 'Find your way around', summary: 'Learn the workspace rail, top bar, bottom navigation on phones, and what each role sees.', keywords: 'navigation rail sidebar topbar bottom nav mobile menu theme notifications profile layout workspace' },
        { id: 'step-6', title: 'Choose your role guide', summary: 'Pick the guide for Organizer, Coach, or Fan and track your progress step by step.', keywords: 'choose role guide organizer coach fan progress next' }
      ]
    },
    {
      id: 'organizer',
      href: 'organizer.html',
      nav: 'Organizer guide',
      role: 'Organizer',
      title: 'Run the tournament desk',
      summary: 'The complete Organizer guide: create a tournament, review teams, verify payments, run the bracket, schedule, scoring, announcements, and audit log.',
      keywords: 'organizer admin tournament director matchday desk setup bracket schedule scoring payments submissions announcements audit',
      steps: [
        { id: 'step-1', title: 'Sign in to the Matchday desk', summary: 'Sign in as an organizer and read the Matchday desk dashboard tiles and shortcuts.', keywords: 'sign in dashboard organizer matchday desk kpis active tournaments' },
        { id: 'step-2', title: 'Create a tournament', summary: 'Use the three-step Create tournament wizard: Basics, Format & courts, and Review and publish.', keywords: 'create tournament wizard basics format courts division slots fee payment publish draft' },
        { id: 'step-3', title: 'Find and open a tournament', summary: 'Browse tournaments, open the workspace, and read the tournament detail summary.', keywords: 'tournaments list open workspace detail status draft active registration open' },
        { id: 'step-4', title: 'Review team submissions', summary: 'Open Submissions, review registration details, approve complete entries, or reject with a reason.', keywords: 'submissions review approve reject registration eligibility reject reason review queue' },
        { id: 'step-5', title: 'Verify payments', summary: 'Open Payments, check the collection KPIs, and record a payment verification with method, status, reference, and amount.', keywords: 'payments verify collection outstanding reference gcash maya bank transfer amount paid partial' },
        { id: 'step-6', title: 'Check teams and team profiles', summary: 'Use Teams to scan every team in a tournament and open a Team profile for roster, staff, and registration details.', keywords: 'teams directory team profile roster coach record city change tournament review queue' },
        { id: 'step-7', title: 'Generate and read the bracket', summary: 'Preview seeds, generate or regenerate the bracket, edit slots, and generate playoffs for round robin events.', keywords: 'bracket generate seed preview regenerate edit slots byes round robin playoffs' },
        { id: 'step-8', title: 'Build and read the court schedule', summary: 'Build a schedule preview, clear conflicts, publish it, and reschedule matches or share and print the schedule.', keywords: 'schedule build preview publish conflicts reschedule court day list subscribe ics print' },
        { id: 'step-9', title: 'Open matchups and official game stats', summary: 'Use Matchups and Game stats to inspect a game, switch to in-game scoring, or enter a final score quickly.', keywords: 'matchups game stats box score quarter in-game scoring scorekeeper enter final score correct score' },
        { id: 'step-10', title: 'Enter scores and player stats', summary: 'Use Game scoring to record quarter points, final score, and player stats, then save a draft or publish the result.', keywords: 'game scoring quarter overtime final score fg 3pt ft reb ast stl blk to pf publish draft correction' },
        { id: 'step-11', title: 'Publish announcements', summary: 'Write and publish announcements with a category, audience, optional pin, and a live preview.', keywords: 'announcements publish headline message audience category pin draft ai preview' },
        { id: 'step-12', title: 'Share the live scoreboard', summary: 'Open and share the public live scoreboard link; it refreshes automatically every 20 seconds.', keywords: 'live scoreboard public link share updates every 20 seconds fans' },
        { id: 'step-13', title: 'Read standings', summary: 'Use Standings to read the table, playoff cut, point differential, and seeding for a tournament.', keywords: 'standings table wins losses pf pa diff seed playoff cut tiebreaker' },
        { id: 'step-14', title: 'Follow the audit trail', summary: 'Use the Audit log to see who changed what, when, and the old and new values.', keywords: 'audit log history entries corrections approvals payments old new values' },
        { id: 'step-15', title: 'Tune the workspace and sign out', summary: 'Change theme, density, and motion; update your password; review sessions; and sign out safely.', keywords: 'profile theme dark density compact motion password sessions log out sign out keyboard shortcuts' }
      ]
    },
    {
      id: 'coach',
      href: 'coach.html',
      nav: 'Coach guide',
      role: 'Coach',
      title: 'Get your team on the court',
      summary: 'The complete Coach guide: register a team, build a roster, pay and submit, then track your team, bracket, schedule, standings, and announcements.',
      keywords: 'coach team registration roster eligibility payment submit bracket schedule standings announcements',
      steps: [
        { id: 'step-1', title: 'Sign in to the Coach corner', summary: 'Sign in as a coach and read the Coach corner dashboard tiles and shortcuts.', keywords: 'sign in coach corner dashboard kpis teams registration' },
        { id: 'step-2', title: 'Find an open tournament', summary: 'Browse tournaments and find one whose status is Registration open.', keywords: 'tournaments registration open register team one team per tournament' },
        { id: 'step-3', title: 'Start the team registration', summary: 'Open the four-step registration form, choose the division, and enter team details or fill sample data.', keywords: 'register team step 1 division team name city coach fill sample data' },
        { id: 'step-4', title: 'Build the roster', summary: 'Add 8 to 12 players with birthdates and unique jersey numbers from 1 to 99.', keywords: 'roster players 8 12 jersey number birthdate add player eligibility age' },
        { id: 'step-5', title: 'Add eligibility and payment reference', summary: 'Upload or check eligibility documents, give consent, choose a payment method, and enter the reference number.', keywords: 'eligibility consent documents payment method gcash maya bank transfer cash reference' },
        { id: 'step-6', title: 'Review and submit', summary: 'Check the review summary and submit; your registration becomes pending organizer review.', keywords: 'review submit registration submit pending approved rejected one team per coach' },
        { id: 'step-7', title: 'Track and update your team', summary: 'Use My team to follow approval, fix payment references, read organizer feedback, and edit the roster while unlocked.', keywords: 'my team status roster locked update payment reference organizer feedback public profile register another team' },
        { id: 'step-8', title: 'Follow the bracket and schedule', summary: 'Use Bracket and Schedule to see when and where your team plays.', keywords: 'bracket schedule my team games court date subscribe print announcements' },
        { id: 'step-9', title: 'Read standings and announcements', summary: 'Check Standings, announcements for coaches, and the public live scoreboard.', keywords: 'standings announcements coaches notices live scoreboard' }
      ]
    },
    {
      id: 'fan',
      href: 'fan.html',
      nav: 'Fan guide',
      role: 'Fan / Parent',
      title: 'Follow every game courtside',
      summary: 'The complete Fan and Parent guide: follow the bracket, schedule, standings, announcements, live scores, phone layout, and privacy.',
      keywords: 'fan parent spectator courtside pass bracket schedule standings announcements live scores mobile privacy',
      steps: [
        { id: 'step-1', title: 'Sign in to your Courtside pass', summary: 'Sign in as a fan and read the Courtside pass dashboard shortcuts.', keywords: 'sign in fan courtside pass dashboard shortcut' },
        { id: 'step-2', title: 'Follow the bracket', summary: 'Use Bracket to follow rounds, scores, and who advances. Tap a game for details.', keywords: 'bracket rounds scores winners advance game stats' },
        { id: 'step-3', title: 'Check the schedule', summary: 'Use Schedule to filter by court and date and open a day list for tip-off times.', keywords: 'schedule court filter date day list tip off time' },
        { id: 'step-4', title: 'Read standings and results', summary: 'Use Standings to see wins, losses, points for and against, and the playoff cut.', keywords: 'standings results wins losses points diff playoff cut seed matchups' },
        { id: 'step-5', title: 'Catch announcements', summary: 'Read announcements for fans; pinned notices appear first.', keywords: 'announcements notices fans pinned categories' },
        { id: 'step-6', title: 'Watch the live scoreboard', summary: 'Follow the live scoreboard and published game stats; scoring screens are read-only for fans.', keywords: 'live scoreboard game stats read only fan view updates 20 seconds' },
        { id: 'step-7', title: 'Use HoopFlow on your phone', summary: 'Use the bottom navigation and More sheet on a phone; the layout is built for courtside use.', keywords: 'phone mobile bottom nav more sheet responsive' },
        { id: 'step-8', title: 'Know what stays private', summary: 'Understand which details fans can see and which details stay with coaches and organizers.', keywords: 'privacy private eligibility payment docs team profile public' }
      ]
    }
  ],
  extras: [
    { href: 'index.html#demo', label: 'Overview', title: 'Sample data in this guide', summary: 'What the screenshots show, which details are placeholders, and how to get an account.', keywords: 'sample data screenshots placeholder account sign in login organizer coach fan' },
    { href: 'index.html#permissions', label: 'Overview', title: 'Roles and permissions at a glance', summary: 'What organizers, coaches, and fans can see and do, and where scorekeeping lives in this build.', keywords: 'permissions roles access can edit scorekeeper read only' },
    { href: 'index.html#flow', label: 'Overview', title: 'The HoopFlow matchday flow', summary: 'Six stages from creating a tournament to following results.', keywords: 'flow process lifecycle matchday' },
    { href: 'index.html#troubleshooting', label: 'Overview', title: 'Troubleshooting and FAQ', summary: 'Fixes for sign-in, registration, locked rosters, read-only score screens, and sample data.', keywords: 'faq troubleshooting help problem error locked cannot sign in' }
  ]
};
