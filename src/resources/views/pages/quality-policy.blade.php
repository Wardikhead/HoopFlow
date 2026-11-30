{{-- Blade view for the public quality policy. --}}
@extends('layouts.landing')

@section('title', 'HoopFlow Quality Policy')

@section('content')
<section class="hf-lp-policy" data-testid="quality-policy" aria-labelledby="quality-policy-title">
    <header class="hf-lp-policy__hero">
        <div class="hf-lp-shell">
            <span class="hf-eyebrow hf-lp-eyebrow">Quality policy</span>
            <h1 id="quality-policy-title">The record <em>has to be right.</em></h1>
            <p>
                HoopFlow keeps a league's eligibility, payments, brackets, schedules, scores, and
                standings in one place. That only works if the record can be trusted. This policy
                says what that trust requires and how we check it.
            </p>
            <div class="hf-lp-policy__meta">
                <span><i class="bi bi-calendar3" aria-hidden="true"></i> Last reviewed · November 2026</span>
                <span><i class="bi bi-shield-check" aria-hidden="true"></i> Applies to every release</span>
            </div>
        </div>
    </header>

    <div class="hf-lp-shell hf-lp-policy__body">
        <p class="hf-lp-policy__statement">
            Every release must be accurate, fair, private, and dependable on matchday. A feature is
            not done because it renders; it is done when it passes the same quality gates as the
            rest of HoopFlow.
        </p>

        <ol class="hf-lp-policy__list">
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">01</span>
                <div>
                    <h2>One record, one truth.</h2>
                    <p>
                        Brackets, schedules, standings, and live scores read from the same
                        tournament data. A corrected score updates the record it touches, not a
                        copy in a chat or a spreadsheet.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">02</span>
                <div>
                    <h2>Eligibility before seeding.</h2>
                    <p>
                        Birthdate checks, guardian consent, and document review are recorded
                        before a player can compete. Every rejection carries a written reason.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">03</span>
                <div>
                    <h2>Privacy for minors.</h2>
                    <p>
                        Collect only what the league needs, show only what consent allows, and
                        keep payment and eligibility details out of public pages.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">04</span>
                <div>
                    <h2>Dependable on matchday.</h2>
                    <p>
                        Public pages work on a phone, score actions confirm before they save, and
                        every correction is attributed in the audit log.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">05</span>
                <div>
                    <h2>Access on purpose.</h2>
                    <p>
                        Roles are scoped, sessions are controlled, and only the session signed in
                        the longest can sign out the others.
                    </p>
                </div>
            </li>
            <li class="hf-lp-policy__item">
                <span class="hf-lp-policy__num" aria-hidden="true">06</span>
                <div>
                    <h2>Quality gates before release.</h2>
                    <p>
                        Pint, Larastan level 6, and the Pest suite must pass. Manual review covers
                        the paths a test cannot see.
                    </p>
                </div>
            </li>
        </ol>

        <aside class="hf-lp-policy__gates" aria-labelledby="quality-policy-gates-title">
            <h2 id="quality-policy-gates-title">Before a release ships</h2>
            <ul>
                <li>
                    <i class="bi bi-braces" aria-hidden="true"></i>
                    <strong>Larastan level 6</strong>
                    <span>Static analysis</span>
                </li>
                <li>
                    <i class="bi bi-magic" aria-hidden="true"></i>
                    <strong>Laravel Pint</strong>
                    <span>Formatting</span>
                </li>
                <li>
                    <i class="bi bi-check2-circle" aria-hidden="true"></i>
                    <strong>Pest</strong>
                    <span>Unit and feature tests</span>
                </li>
            </ul>
        </aside>

        <p class="hf-lp-policy__note">
            This policy is reviewed with every release and applies to the landing preview, the
            organizer workspace, and the public matchday pages. Questions about it belong with the
            HoopFlow team.
        </p>

        <a class="hf-lp-policy__back" href="{{ route('home') }}">
            Back to HoopFlow <i class="bi bi-arrow-right" aria-hidden="true"></i>
        </a>
    </div>
</section>
@endsection
