{{-- Blade view for the public privacy policy. --}}
@extends('layouts.landing')

@section('title', 'HoopFlow Privacy Policy')

@section('content')
<section class="hf-lp-policy" data-testid="privacy-policy" aria-labelledby="privacy-policy-title">
    <header class="hf-lp-policy__hero">
        <div class="hf-lp-shell">
            <span class="hf-eyebrow hf-lp-eyebrow">Privacy policy</span>
            <h1 id="privacy-policy-title">The game is public. <em>The data is not.</em></h1>
            <p>
                HoopFlow keeps a youth league's accounts, rosters, eligibility records, payments,
                schedules, and standings in one place. Much of that information belongs to minors.
                This policy explains what we collect, why we need it, who can see it, and the
                choices players and guardians have.
            </p>
            <div class="hf-lp-policy__meta">
                <span><i class="bi bi-calendar3" aria-hidden="true"></i> Effective · December 2026</span>
                <span><i class="bi bi-shield-check" aria-hidden="true"></i> Aligned with RA 10173</span>
            </div>
        </div>
    </header>

    <div class="hf-lp-shell hf-lp-policy__body">
        <p class="hf-lp-policy__statement">
            Collect the minimum, record guardian consent, and keep private details off public pages.
        </p>

        <ol class="hf-lp-policy__list">
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">01</span>
                <div>
                    <h2>Who we are.</h2>
                    <p>
                        HoopFlow is a youth basketball tournament management system built and
                        operated by Jeward T. Mahinay and Rusty Japos in the Philippines. The
                        HoopFlow team controls the account and operations data described here.
                        Tournament organizers control the player records they enter for their own
                        events.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">02</span>
                <div>
                    <h2>Account data.</h2>
                    <p>
                        To create an account we collect your full name, email address, password,
                        chosen role, and optional club or organization. Passwords are stored only as
                        one-way hashes. We use this information to sign you in, assign the right
                        permissions, and contact you about your league.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">03</span>
                <div>
                    <h2>Player and guardian data.</h2>
                    <p>
                        Coaches and organizers enter a player's name, birthdate, jersey number,
                        position, optional photo, guardian name and phone number, guardian consent
                        status and timestamp, and eligibility document status. We use it to check age
                        and residency eligibility, confirm consent, build rosters, and keep the
                        competition fair. Players do not need HoopFlow accounts.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">04</span>
                <div>
                    <h2>Payment data.</h2>
                    <p>
                        When a team pays an entry fee, we record the amount, currency, method,
                        reference or receipt number, status, and any remarks. We do not store card
                        numbers or e-wallet credentials. Payment records are used to confirm entries
                        and process refunds.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">05</span>
                <div>
                    <h2>Operations and security data.</h2>
                    <p>
                        Like any web application, we log sign-ins, session activity, IP address,
                        browser user agent, and sensitive actions such as eligibility decisions and
                        score corrections. These records keep the league accountable and help us
                        detect abuse. Your browser also stores display preferences locally; they are
                        not sent to us.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">06</span>
                <div>
                    <h2>What is public.</h2>
                    <p>
                        Public matchday pages may show team names, schedules, scores, and standings.
                        They do not show birthdates, guardian contacts, eligibility documents,
                        payment details, or account data. Private workspaces are limited by role.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">07</span>
                <div>
                    <h2>Who we share with.</h2>
                    <p>
                        We share data with the tournament organizers and committee members who run
                        your league, and with service providers that host the application and
                        database. We may disclose information when the law requires it. We do not
                        sell personal information or use it for advertising.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">08</span>
                <div>
                    <h2>How long we keep it.</h2>
                    <p>
                        We keep account and tournament records while the league is active, and
                        afterward as needed for audit, dispute, and legal obligations. When data is
                        no longer needed, we delete or anonymize it. You can ask for deletion at any
                        time; if a legal or audit duty prevents it, we will tell you why.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">09</span>
                <div>
                    <h2>How we protect it.</h2>
                    <p>
                        Passwords are hashed, access is scoped by role, sensitive actions are written
                        to an audit log, and data is sent over HTTPS. No system is perfectly secure,
                        so report a concern to us and we will investigate.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">10</span>
                <div>
                    <h2>Minors and guardian consent.</h2>
                    <p>
                        Most players are minors. A coach or organizer records guardian consent before
                        a player competes, including the consent version and time. A guardian may ask
                        to see their child's information, correct it, withdraw consent, or request
                        deletion. Withdrawing consent may make a player ineligible. Public display
                        follows the consent on record.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">11</span>
                <div>
                    <h2>Contact us.</h2>
                    <p>
                        Send privacy questions and data requests to
                        <a href="mailto:jewardmahinay@gmail.com">jewardmahinay@gmail.com</a>. We may
                        ask for proof of identity before acting, and we will respond within the
                        period required by law. If you are not satisfied with our response, you may
                        complain to the National Privacy Commission.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">12</span>
                <div>
                    <h2>Changes to this policy.</h2>
                    <p>
                        We may update this policy as HoopFlow changes. The effective date above will
                        change, and material updates will be announced in the app.
                    </p>
                </div>
            </li>
        </ol>

        <aside class="hf-lp-policy__gates" aria-labelledby="privacy-rights-title">
            <h2 id="privacy-rights-title">Your rights under RA 10173</h2>
            <ul>
                <li>
                    <i class="bi bi-info-circle" aria-hidden="true"></i>
                    <strong>Be informed</strong>
                    <span>Know how data is used</span>
                </li>
                <li>
                    <i class="bi bi-search" aria-hidden="true"></i>
                    <strong>Access</strong>
                    <span>Ask for a copy</span>
                </li>
                <li>
                    <i class="bi bi-pencil-square" aria-hidden="true"></i>
                    <strong>Correct</strong>
                    <span>Fix wrong details</span>
                </li>
                <li>
                    <i class="bi bi-trash3" aria-hidden="true"></i>
                    <strong>Erase or block</strong>
                    <span>Ask us to remove data</span>
                </li>
                <li>
                    <i class="bi bi-hand-raised" aria-hidden="true"></i>
                    <strong>Object</strong>
                    <span>Stop non-essential processing</span>
                </li>
                <li>
                    <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i>
                    <strong>Portability</strong>
                    <span>Get data in a usable format</span>
                </li>
            </ul>
        </aside>

        <p class="hf-lp-policy__note">
            This policy covers the landing preview, the organizer and coach workspaces, and the
            public matchday pages. It is aligned with the Data Privacy Act of 2012 (RA 10173) and
            its implementing rules, and it is reviewed with every release.
        </p>

        <a class="hf-lp-policy__back" href="{{ route('home') }}">
            Back to HoopFlow <i class="bi bi-arrow-right" aria-hidden="true"></i>
        </a>
    </div>
</section>
@endsection
