# Portfolio contact delivery

The browser sends the contact form once to FormSubmit's documented cross-origin AJAX endpoint for the already activated public portfolio email. The browser sends no site credentials or cookies. The legacy same-origin POST /api/contact returns a fallback without forwarding; stale tabs retain their draft. No new Vercel configuration or paid service is required.

The browser checks length, topic, email and honeypot, and blocks concurrent submission. These client checks are not a server-wide rate limit. FormSubmit provides external spam controls (no CAPTCHA-disable option is sent). The form discloses the processor and links to direct email. FormSubmit documents a 30-day retention period.

An affirmative provider response confirms submission, not inbox placement. A timeout may still deliver. The form preserves text on unconfirmed delivery, offers prefilled direct email, and does not retry or fail over to another provider.

Run `node --test scripts/test-contact-delivery.mjs`. Test with a mocked browser submission and confirm provider CORS without sending mail. A real web-to-inbox check requires one owner-approved test and independent Gmail verification. Never send real email in CI.
