{{-- Blade view for the public terms of service. --}}
@extends('layouts.landing')

@section('title', 'HoopFlow Terms of Service')

@section('content')
<section class="hf-lp-policy" data-testid="terms" aria-labelledby="terms-title">
    <header class="hf-lp-policy__hero">
        <div class="hf-lp-shell">
            <span class="hf-eyebrow hf-lp-eyebrow">Terms of service</span>
            <h1 id="terms-title">Same court. <em>Clear rules.</em></h1>
            <p>
                These terms govern the use of HoopFlow, a youth basketball tournament management
                system built and operated by Jeward T. Mahinay and Rusty Japos in the Philippines.
                By creating an account or using the app, you agree to these terms.
            </p>
            <div class="hf-lp-policy__meta">
                <span><i class="bi bi-calendar3" aria-hidden="true"></i> Effective · December 2026</span>
                <span><i class="bi bi-file-earmark-text" aria-hidden="true"></i> Read with the Privacy Policy</span>
            </div>
        </div>
    </header>

    <div class="hf-lp-shell hf-lp-policy__body">
        <p class="hf-lp-policy__statement">
            Run the league honestly, keep your account safe, and respect the people behind the
            records.
        </p>

        <ol class="hf-lp-policy__list">
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">01</span>
                <div>
                    <h2>Using HoopFlow.</h2>
                    <p>
                        HoopFlow provides software for registration, eligibility, payments,
                        brackets, schedules, scores, and standings. You may use it only for lawful
                        tournament and league operations. These terms apply to every account and to
                        anyone who uses an account.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">02</span>
                <div>
                    <h2>Your account.</h2>
                    <p>
                        Give accurate details, keep your password private, and do not share your
                        login. You are responsible for activity under your account. Tell us right
                        away if you suspect unauthorized access. Roles are scoped, so only use the
                        permissions you were given.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">03</span>
                <div>
                    <h2>Who can use it.</h2>
                    <p>
                        Accounts are for organizers, coaches, and fans. Players do not need
                        accounts; coaches and organizers register them, and guardian consent is
                        handled under the <a href="{{ route('privacy') }}">Privacy Policy</a>. If you
                        create an account, you confirm that you can agree to these terms or have a
                        guardian's permission to do so.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">04</span>
                <div>
                    <h2>Acceptable use.</h2>
                    <p>
                        Do not submit false player details or eligibility documents, attempt to
                        access another account or league, scrape or overload the service, harass
                        other users, or use HoopFlow for anything illegal. We may remove content or
                        restrict access when these rules are broken.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">05</span>
                <div>
                    <h2>Tournament authority.</h2>
                    <p>
                        Organizers run their own tournaments. They set the rules, entry fees,
                        schedules, and eligibility requirements, and they decide disputes,
                        forfeits, and corrections. HoopFlow provides the record and an audit trail;
                        it does not referee the game or overrule a league's decision.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">06</span>
                <div>
                    <h2>Eligibility and minors.</h2>
                    <p>
                        Organizers and guardians are responsible for the accuracy of age, residency,
                        and consent records. HoopFlow checks what is entered, but it cannot verify
                        documents or guarantee that a player is eligible. Withdrawing guardian
                        consent may make a player ineligible.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">07</span>
                <div>
                    <h2>Payments.</h2>
                    <p>
                        Organizers set entry fees and refund rules. HoopFlow records the amount,
                        method, reference number, and status of a payment; it does not process card
                        or e-wallet payments and does not hold funds. Payment questions and refunds
                        belong with the organizer running the tournament.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">08</span>
                <div>
                    <h2>Your content.</h2>
                    <p>
                        You keep ownership of the team names, logos, photos, announcements, and other
                        content you submit. You give us permission to store, display, and back up
                        that content so HoopFlow can run. Only submit content you have the right to
                        use, and keep private details out of fields that appear on public pages.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">09</span>
                <div>
                    <h2>Availability and changes.</h2>
                    <p>
                        We work to keep HoopFlow running, but the service is provided as available.
                        Maintenance, outages, and changes to features can happen. We may add, change,
                        or remove functionality, and we will give notice of material changes when we
                        can.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">10</span>
                <div>
                    <h2>Disclaimers.</h2>
                    <p>
                        HoopFlow is provided without warranties to the fullest extent permitted by
                        law. Scores, standings, and eligibility results depend on what organizers
                        and coaches enter. Player safety, venue conditions, and game conduct remain
                        the responsibility of the league and its officials.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">11</span>
                <div>
                    <h2>Limitation of liability.</h2>
                    <p>
                        To the fullest extent permitted by law, HoopFlow is not liable for indirect,
                        incidental, or consequential losses, or for lost entries, payments, or
                        season records caused by events outside our control. Nothing in these terms
                        removes rights you have under Philippine law.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">12</span>
                <div>
                    <h2>Ending access.</h2>
                    <p>
                        You may stop using HoopFlow at any time. We may suspend or close an account
                        that breaks these terms, risks another user, or misuses the service. Data
                        requests after closure are handled under the Privacy Policy.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">13</span>
                <div>
                    <h2>Governing law.</h2>
                    <p>
                        These terms are governed by the laws of the Philippines. If a dispute
                        arises, talk to us first so we can try to resolve it. If that fails, the
                        courts of the Philippines have jurisdiction.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">14</span>
                <div>
                    <h2>Changes to these terms.</h2>
                    <p>
                        We may update these terms as HoopFlow changes. The effective date above will
                        change, and material updates will be announced in the app. Continuing to use
                        HoopFlow after an update means you accept the new terms.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">15</span>
                <div>
                    <h2>Contact us.</h2>
                    <p>
                        Send questions about these terms to
                        <a href="mailto:jewardmahinay@gmail.com">jewardmahinay@gmail.com</a>.
                    </p>
                </div>
            </li>
        </ol>

        <aside class="hf-lp-policy__gates" aria-labelledby="terms-asks-title">
            <h2 id="terms-asks-title">What we ask of you</h2>
            <ul>
                <li>
                    <i class="bi bi-person-check" aria-hidden="true"></i>
                    <strong>Be accurate</strong>
                    <span>Use real player and team details</span>
                </li>
                <li>
                    <i class="bi bi-shield-lock" aria-hidden="true"></i>
                    <strong>Guard your login</strong>
                    <span>Do not share your password</span>
                </li>
                <li>
                    <i class="bi bi-people" aria-hidden="true"></i>
                    <strong>Respect others</strong>
                    <span>No harassment or abuse</span>
                </li>
                <li>
                    <i class="bi bi-file-earmark-check" aria-hidden="true"></i>
                    <strong>No false records</strong>
                    <span>Eligibility documents must be real</span>
                </li>
                <li>
                    <i class="bi bi-flag" aria-hidden="true"></i>
                    <strong>Follow the league</strong>
                    <span>Organizers decide the competition</span>
                </li>
                <li>
                    <i class="bi bi-lock" aria-hidden="true"></i>
                    <strong>Protect privacy</strong>
                    <span>Keep private details off public pages</span>
                </li>
            </ul>
        </aside>

        <p class="hf-lp-policy__note">
            These terms are a plain-language agreement for using HoopFlow. They sit alongside the
            <a href="{{ route('privacy') }}">Privacy Policy</a> and do not replace the tournament
            rules set by your league. Questions belong with the HoopFlow team.
        </p>

        <a class="hf-lp-policy__back" href="{{ route('home') }}">
            Back to HoopFlow <i class="bi bi-arrow-right" aria-hidden="true"></i>
        </a>
    </div>
</section>
@endsection
