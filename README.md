# Home Crown

**Live site:** https://home-crown.web.app

**Admin dashboard:** https://home-crown.web.app/admin/

Home Crown is a mobile-friendly landing page for an at-home textured-hair styling service in Sokcho, South Korea. It introduces the salon, shows braids, twists, cornrows and locs with indicative prices, explains the home-visit booking process, and collects appointment requests.

## Booking flow

Customers enter their name, WhatsApp number, preferred style and date, Sokcho neighborhood, and optional details. After submitting, the page saves the request in that browser and offers prefilled WhatsApp chats to:

- +82 10-2604-2212
- +82 10-2039-3180

The confirmation also shows demo transfer instructions and estimates a 50% deposit from the midpoint of the selected budget range: ₩30,000 for ₩50,000–70,000 or ₩42,500 for ₩70,000–100,000. If the customer chooses “Not sure yet,” it asks them to confirm the amount on WhatsApp. **The displayed bank account is dummy data for demonstration only. Customers must not transfer real money to it.** For real bookings, confirm the final price and verified payment details first, pay the deposit before the appointment, and attach the transfer screenshot in a WhatsApp chat. Messages are not sent automatically, payments are not processed by the site, and booking requests are not stored centrally or sent to Firebase. Connect a backend before relying on the form to receive or manage real bookings.

## Admin access

The live admin page is sign-in gated with Firebase Authentication. It accepts the username `admin`, which maps to the Firebase account `admin@home-crown.web.app`. There is no public sign-up form. To enable access:

1. In [Firebase Authentication sign-in providers](https://console.firebase.google.com/project/home-crown/authentication/providers), enable **Email/Password**.
2. In [Firebase Authentication users](https://console.firebase.google.com/project/home-crown/authentication/users), add a user with email `admin@home-crown.web.app` and set a new password directly in Firebase Console. Do not reuse a password shared in chat. This alias has no mailbox, so password recovery must be handled by the project owner in Firebase Console.
3. Open the [admin dashboard](https://home-crown.web.app/admin/) and sign in as `admin`.

The dashboard currently shows illustrative sample metrics and bookings only. The landing-page form stores requests in each visitor's browser; it does not send them to Firebase, so the admin dashboard cannot see real customer bookings. Firebase Hosting serves static files publicly, so authentication gates the dashboard interface but does not make its bundled sample data private. Do not add sensitive customer information until bookings are stored in a backend protected by Firebase Authentication and security rules.

The original local dashboard prototype is also present in the project-root [`index.html`](./index.html).

## Files

- [`public/index.html`](./public/index.html) — deployed page structure
- [`public/styles.css`](./public/styles.css) — responsive purple salon design
- [`public/script.js`](./public/script.js) — booking form and WhatsApp links
- [`public/admin/`](./public/admin) — Firebase-authenticated admin dashboard demo
- [`firebase.json`](./firebase.json) — Firebase Hosting configuration
- [`.firebaserc`](./.firebaserc) — Firebase project selection (`home-crown`)

## Preview and deploy

Open [`public/index.html`](./public/index.html) in a browser to preview the public page.

### Deploy automatically when pushing to GitHub

The GitHub Actions workflow in [`.github/workflows/deploy-firebase-hosting.yml`](./.github/workflows/deploy-firebase-hosting.yml) deploys `public/` to the live Firebase site after each push to `main`. To enable it, add a repository secret named `FIREBASE_SERVICE_ACCOUNT`:

1. In Google Cloud Console for project `home-crown`, create a service account and grant it the **Firebase Hosting Admin** role.
2. Create a JSON key for that service account.
3. In the GitHub repository, open **Settings → Secrets and variables → Actions → New repository secret**. Set the name to `FIREBASE_SERVICE_ACCOUNT` and paste in the full JSON key contents.

Keep the key only in GitHub Secrets; do not commit it to the repository or share it in chat. After the secret is configured, push changes to `main` and check the repository's **Actions** tab for deployment status. The site is public, so successful deployments are visible to anyone with its link.

For a one-time manual deploy after Firebase CLI sign-in, run this from the project folder:

```sh
npx --yes firebase-tools@latest deploy --only hosting --project home-crown
```

The local watcher in [`watch-deploy.js`](./watch-deploy.js) is optional; it publishes changes in `public/` as you save when you run `node watch-deploy.js`.

Firebase Hosting is configured to revalidate site files instead of keeping stale cached copies. A local `file://` preview does not update when Hosting is deployed; use the live URL. If an already-open browser tab still shows an older copy, hard refresh it (Cmd+Shift+R on macOS).
