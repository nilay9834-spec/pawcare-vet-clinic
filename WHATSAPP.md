# WhatsApp automation

Three automatic messages, sent through the official WhatsApp Business Platform (Cloud API):

| When | Template name | Category | Goes to |
|---|---|---|---|
| Right after a booking request | `booking_received` | Utility | customers who ticked "appointment updates" |
| About 7 days after a visit is marked Completed | `review_request` | Utility (Meta decides) | customers who ticked either box |
| About 30 days after a Completed visit | `grooming_offer` | Marketing | customers who ticked "offers", at most one a month |

Customers can reply STOP at any time. That clears both consents.

## Templates to create in WhatsApp Manager (language: English)

**booking_received** (Utility)
```
Hi {{1}}, thank you for choosing {{2}}. We have received your appointment request for {{3}} on {{4}}. We will confirm it shortly. If you need to change anything, just reply to this message.
```
Sample values: Asha, PawCare Veterinary Clinic, Bruno, Wed 30 Dec 2026, 10:00 AM - 11:00 AM

**review_request** (Utility)
```
Hi {{1}}, we hope {{2}} is doing well after the visit to {{3}}. If you were happy with our care, would you take a minute to rate us? It helps other pet parents find us: {{4}} Thank you!
```
Sample values: Asha, Bruno, PawCare Veterinary Clinic, https://g.page/r/example/review

**grooming_offer** (Marketing)
```
Hi {{1}}, it has been a month since {{2}} visited {{3}}. Here is a little treat for your best friend: {{4}}. {{5}} Reply STOP to opt out of offers.
```
Sample values: Asha, Bruno, PawCare Veterinary Clinic, 50% off on grooming this month, Valid until 31 March. Book ahead.

Meta rules: a template cannot start or end with a variable, values cannot contain line breaks, and every template must be approved before it can be sent.

## Settings (Render > Environment)
See `server/.env.example`. Start with `WHATSAPP_DRY_RUN=true`, check the WhatsApp page in the admin panel, then set it to `false`.

## Addresses on your Render service
- Webhook (give this to Meta): `https://YOUR-SERVICE.onrender.com/webhooks/whatsapp`, verify token = `WHATSAPP_VERIFY_TOKEN`, subscribe to the `messages` field.
- Follow-up check (optional, for n8n or a free timer): `https://YOUR-SERVICE.onrender.com/cron/whatsapp?key=CRON_SECRET`. The server also runs the check by itself every 30 minutes while it is awake.
