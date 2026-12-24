# Portfolio contact delivery

The contact form calls the same-origin POST /api/contact, which validates the form and forwards it once to FormSubmit's activated portfolio address. FormSubmit processes submissions and documents a 30-day retention period. No new Vercel configuration, credentials, or paid service are required. The previous Resend variables are unused by this route; do not remove host settings without checking any separate consumers.

An affirmative provider response confirms submission, not inbox placement. An error or timeout may still deliver. The form keeps the typed text, offers a prefilled email draft, and never retries automatically or sends through a second provider. Direct email is always available.

The endpoint checks validation, size, browser cross-site metadata and a honeypot before it forwards. The bounded IP throttle is per warm Vercel instance, not a global rate limit. The provider’s spam controls are not explicitly disabled. If abuse appears, configure a host-level POST-specific rate limit or disable the forwarding path.

Run `node --test scripts/test-contact-delivery.mjs` for mocked delivery tests. A direct provider test reached Gmail Inbox even though the request timed out; an earlier setup message went to Spam. An actual production form submission requires separate owner approval and independent Gmail verification. Never send real email in CI or in a smoke test.
