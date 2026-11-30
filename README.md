# Zoom Dispatch

A mobile-first web app for Zoom Dispatch in Ring Road, Benin City. Customers, vendors, and the owner use it in a browser on a phone or computer. Monday, November 30, 2026 is a non-commercial demo with sample orders and at most five people signing in. The owner will update the sample order statuses manually during the demo.

## Phase 0

- The project owner approved the build plan and division of work and confirmed that Mr Humphrey approved the client brief.
- Neon Free project `zoom-dispatch` is provisioned in AWS Europe West 2 (London). The workspace reads the connection from the Git-ignored `.env.local` file. A read-only `SELECT 1` verified the connection.
- The current workspace root is the Zoom Dispatch project folder. Git tracks `origin/main`. OpenCode handles the GitHub checkpoints.
- Vercel Hobby is selected for the non-commercial demo and dashboard access is confirmed. Connect the repository when the first runnable build is ready. Live customer hosting is a later decision.
- Confirm the client's coverage areas, quote process, same-day wording, pay-on-delivery policy, and rules for fragile or valuable parcels, address changes, and cancellations before publishing the FAQ.
- Confirm the weekly figures before using them in public copy or the demo. The guide associates 300 with Instagram deliveries and the brief associates 300 with customer contacts.

## Proposed stack

Next.js App Router, TypeScript, Tailwind CSS, Neon PostgreSQL, Better Auth for owner and vendor sign-in, and Botpress Webchat. The website and dashboard share one responsive web app. GitHub is the source control remote.

## Run the foundation locally

Use Node.js 22 or newer. Install dependencies with `npm ci`, then run `npm run dev` and open `http://localhost:3000`. Copy `.env.example` to `.env.local` when setting up a fresh checkout. Set `DATABASE_URL` to the Neon connection string and generate a unique `BETTER_AUTH_SECRET` of at least 32 characters. Run `npm run db:migrate` to apply the versioned database migrations and initialize Better Auth.

Set `OWNER_EMAIL` before running migrations. Migration `004` grants the configured existing owner account dashboard access. On a fresh database, provision the owner after migrating. From PowerShell 7, run the following command and enter a password of at least 12 characters at the masked prompt. Public sign-up creates vendor accounts.

```powershell
Read-Host -MaskInput 'Owner password' | npm run owner:create
```

For deployment, set the server environment variables in Vercel and set `BETTER_AUTH_URL` to the actual HTTPS demo origin. Keep the connection string and authentication secret out of Git.

### Rider dispatch pilot

Apply migration `007_rider_dispatch.sql` with `npm run db:migrate` on the target database before deploying the rider release. The migration leaves the client pilot off and adds no old orders to the queue. Rider invitations use the configured verification email provider and the same preview inbox restrictions.

After reviewing the rollout, invite riders from **Owner → Riders**. Once they activate their accounts, enable the client pilot there. Clear each eligible order with **Ready for dispatch** after confirming the fee. A rider must open `/rider` and go online to receive offers. Use **Pause client pilot** to withdraw outstanding offers while preserving accepted jobs and the waiting queue. Vendor and staff-created orders can still be assigned manually.

The Phase 1 homepage uses Antigravity’s design and components under `src/components/zoom-ui/`.

## Phase 2 owner tools

Sign in at `/sign-in`. The owner goes to the dashboard and vendors go to their application status page. The owner overview uses real Neon counts. In Vendors, approve or reject new applications. In Orders, create a direct order or select an approved vendor. Enter a landmark and contact number for both stops. After saving, open the order to update its stage or copy the rider summary for Telegram. Delivered and failed orders are closed.

## Routes and responsibilities

| Route | Access | Implementation |
| --- | --- | --- |
| `/` | Public | Antigravity designs the homepage. Codex integrates it and supplies client-approved copy. |
| `/vendors/signup` | Public account creation, then signed-in application | Vendors create credentials and submit their business details. |
| `/vendors/account` | Signed-in vendor | Vendors see the status of their own application. Applications submitted before accounts were introduced stay with dispatch. |
| `/track` | Public | Antigravity designs the lookup and timeline. Codex owns validation and the lookup. |
| `/enquire` | Public | Codex builds the enquiry and complaint flow and the call link for 09114053936. |
| `/sign-in` | Public sign-in | Shared sign-in routes the owner and vendors to their respective workspaces. The previous `/owner/login` URL redirects here. |
| `/owner` | Owner only | Antigravity designs the overview. Codex supplies authenticated counts and connects the navigation. |
| `/owner/vendors`, `/owner/orders`, `/owner/complaints` | Owner only | Codex builds vendor decisions, order creation and updates, and the Phase 3 complaints workflow. |

Antigravity's component files and mock fixtures belong under `src/components/zoom-ui/` once the Next.js scaffold exists. Codex owns routes, app-wide setup, data access, auth, form actions, and production integration. Antigravity can deliver a standalone component patch before the scaffold exists and check it in the app after the scaffold is available.

## UI inputs

- **Homepage.** Business name, service descriptions, coverage text, sending instructions, tracking explanation, and the Ring Road contact details. Primary destinations are `/vendors/signup`, `/track`, and `/enquire`. Use clearly labeled mock copy for unconfirmed policies and coverage.
- **Tracking.** Antigravity’s `TrackingView` uses `TrackingViewProps` from `src/lib/tracking.ts`. The route supplies the form state and Neon lookup. The view supports idle, loading, found, unknown-code, and error states. It shows the recorded stages and highlights the current stage.
- **Owner overview.** Antigravity’s `OwnerDashboardOverview` receives the authenticated owner email and aggregate counts for new vendor applications, open orders, and open complaints. The authenticated route supplies the Neon counts and the cards link to their respective management pages.

## Data and access

The four starting tables are vendors, orders, status updates, and complaints. The application connects to Neon from the server using `DATABASE_URL`. Codex will implement database access controls, a single authorized owner account, validated public writes, and a rate-limited lookup that returns the public status fields for an unguessable order code. Complaint photos are private. Owner order forms require a landmark for each pickup and drop-off address and produce a short summary for manual sharing with the rider. The five-person demo limit does not grant owner access to other attendees.

Apply migration `003_tracking_and_complaint_photos.sql` before testing Phase 3. The enquiry form requires a code for an existing order and accepts one optional JPEG, PNG, or WebP up to 750 KiB. Neon stores the attachment privately and only the signed-in owner can retrieve it.

## Build and handoffs

1. **Foundation.** Codex scaffolds the app and integrates the public pages. Antigravity starts with the homepage.
2. **Owner tools.** Codex builds the dashboard workflows. Antigravity supplies the dashboard overview.
3. **Tracking and complaints.** Codex builds the workflows. Antigravity supplies the tracking UI.
4. **Chatbot and polish.** Codex configures the FAQ and escalations, prepares four images and their prompts, checks the mobile layout, and deploys to the agreed host.
5. **Testing and demo prep.** Codex runs the project guide's checks and assembles the hand-in pack.

OpenCode handles GitHub setup and commits, pushes, and pull requests at agreed checkpoints. Agent changes should be delivered on separate branches or as patches for review. Stage Zoom Dispatch files explicitly at each checkpoint.

## Phase 4 handoff

- The homepage uses four optimized WebP images. The [image prompts](docs/image-prompts.md) identify the matching files.
- Use the [FAQ](docs/chatbot-faq.md) and [agent instructions](docs/chatbot-instructions.md) for Botpress Webchat. Configure the published Botpress Webchat share link as `NEXT_PUBLIC_BOTPRESS_WEBCHAT_URL` before building. A blank URL leaves the independent phone and enquiry links available.
- In Vercel Hobby, import the GitHub repository with `main` as the production branch. Review the Phase 4 preview before merging. In Production, configure `DATABASE_URL` for the demo database, a private `BETTER_AUTH_SECRET`, the authorized `OWNER_EMAIL`, and the stable HTTPS URL as `BETTER_AUTH_URL`. Keep Preview credentials separate if using database-backed workflows in branch previews.
- Before deploying booking changes, apply the repository migrations to the verified production database and confirm that `book_customer_order` is enabled on `rider_requests`. Migration `006` can also be replayed in a transaction to restore the trigger if its migration record already exists. It leaves existing pending requests for dispatch review. Provision the authorized owner if needed, and use synthetic records to smoke-test booking and signed-out tracking, vendor sign-up and approval, and complaint photo upload and resolution. Keep the stable URL, deployed commit, and chatbot test results for the Phase 5 handoff.
