# Home Crown

**Live site:** https://home-crown.web.app

Home Crown is a mobile-friendly landing page for an at-home textured-hair styling service in Sokcho, South Korea. It introduces the salon, shows braids, twists, cornrows and locs with indicative prices, explains the home-visit booking process, and collects appointment requests.

## Booking flow

Customers enter their name, WhatsApp number, preferred style and date, Sokcho neighborhood, and optional details. After submitting, the page saves the request in that browser and offers prefilled WhatsApp chats to:

- +82 10-2604-2212
- +82 10-2039-3180

The customer chooses a number and taps **Send** in WhatsApp. Messages are not sent automatically, and booking requests are not stored centrally or sent to Firebase. Connect a backend before relying on the form to receive or manage real bookings.

## Public site and admin demo

Firebase Hosting deploys the contents of [`public/`](./public) only. The public site does not include the admin dashboard. A dashboard prototype is available from the project-root [`index.html`](./index.html), but it has no authentication and uses sample data; do not publish it or use it for real customer records until access control and backend storage are implemented.

## Files

- [`public/index.html`](./public/index.html) — deployed page structure
- [`public/styles.css`](./public/styles.css) — responsive purple salon design
- [`public/script.js`](./public/script.js) — booking form and WhatsApp links
- [`firebase.json`](./firebase.json) — Firebase Hosting configuration
- [`.firebaserc`](./.firebaserc) — Firebase project selection (`home-crown`)

## Preview and deploy

Open [`public/index.html`](./public/index.html) in a browser to preview the public page.

After Firebase CLI sign-in, deploy updates from the project folder with:

```sh
npx --yes firebase-tools@latest deploy --only hosting --project home-crown
```
