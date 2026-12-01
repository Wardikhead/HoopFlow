<?php

/** Tests for Login test. */

use Database\Seeders\PrototypeSeeder;

beforeEach(function () {
    $this->seed(PrototypeSeeder::class);
});

it('login page loads', function () {
    $this->get('/login')
        ->assertOk()
        ->assertSee('login-password-toggle', false)
        ->assertSee(route('register'), false);
});

it('login normalizes the email address', function () {
    $this->post('/login', [
        'email' => 'ORGANIZER@HOOPFLOW.PH',
        'password' => 'password',
    ])->assertRedirect(route('dashboard'));
});

it('valid login redirects to dashboard', function () {
    $this->post('/login', [
        'email' => 'organizer@hoopflow.ph',
        'password' => 'password',
    ])->assertRedirect(route('dashboard'));
});

it('welcomes the user with a toast after signing in', function () {
    $this->post('/login', [
        'email' => 'organizer@hoopflow.ph',
        'password' => 'password',
    ])->assertRedirect(route('dashboard'))
        ->assertSessionHas('announcement_toast.title', 'Welcome back, Jeward')
        ->assertSessionHas('announcement_toast.message', 'Your matchday desk is ready.')
        ->assertSessionHas('announcement_toast.tone', 'success');

    $this->get('/dashboard')->assertSee('Welcome back, Jeward', false);
});

it('invalid credentials show error', function () {
    $this->post('/login', [
        'email' => 'organizer@hoopflow.ph',
        'password' => 'wrong-password',
    ])->assertSessionHasErrors('email');
});

it('guest is redirected from dashboard to login', function () {
    $this->get('/dashboard')->assertRedirect(route('login'));
});

it('logout works', function () {
    $this->post('/login', [
        'email' => 'organizer@hoopflow.ph',
        'password' => 'password',
    ])->assertRedirect(route('dashboard'));

    $this->post('/logout')->assertRedirect(route('login'));

    $this->get('/dashboard')->assertRedirect(route('login'));
});
