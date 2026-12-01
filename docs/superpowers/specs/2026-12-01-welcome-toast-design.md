# Welcome Toast After Sign-In

## Goal

Greet a user with a toast right after a successful sign-in or registration, without
adding a new pop-up surface, JavaScript, or CSS.

## Behaviour

- Successful login flashes an `announcement_toast`:
  - Title: `Welcome back, {first_name}`
  - Message: role desk, one of `Your matchday desk is ready.` (organizer),
    `Your coach corner is ready.` (coach), `Your courtside pass is ready.` (fan)
  - Tone: `success`
- Successful registration flashes the same payload with the title
  `Welcome to HoopFlow, {first_name}`.
- The existing toast region in `layouts/public.blade.php` and
  `resources/js/ui/toasts.js` render it; nothing new is added there.
- If a redirect has an intended URL, the toast still appears on the destination page.

## Implementation

- `AuthController::login()` and `AuthController::register()` pass the payload with
  `->with('announcement_toast', ...)`.
- One private helper on `AuthController` builds the payload from the user and a title.

## Tests

- `LoginTest`: signing in flashes the success toast and the dashboard renders the
  greeting.
- `RegistrationTest`: registering flashes the registration greeting.
