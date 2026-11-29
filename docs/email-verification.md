# Email verification rollout

Use an isolated preview database and the branch HTTPS alias for BETTER_AUTH_URL. Set REQUIRE_VERIFIED_EMAIL=true, RESEND_FROM, RESEND_API_KEY (sensitive), and VERIFICATION_TEST_INBOX for this branch. Redeploy after setting the variables. The preview sends only to the specified inbox. With the Resend test sender, use the inbox registered to the Resend account.

Before enabling production enforcement, verify a sending domain in Resend. Using that sender in preview, test a delivered link with the owner’s controlled mailbox and a separately provisioned preview owner account. Confirm that the link returns to staff login and that the password opens the owner dashboard. Also confirm a customer can verify and return to a booking. Keep preview and production databases and credentials separate.

After the inbox and staff checks pass, configure the production sender, a production sending key, the stable HTTPS auth origin, and REQUIRE_VERIFIED_EMAIL=true, with VERIFICATION_TEST_INBOX unset. Redeploy. Existing unverified users must verify at login. Successful verification invalidates pre-verification sessions. If email delivery fails, check Resend delivery logs and sender configuration before retrying. Keep verification links and API keys out of application logs.

Any future recovery or delivery-email sender must read the current account email and emailVerified flag from the database and send only to a verified address.
