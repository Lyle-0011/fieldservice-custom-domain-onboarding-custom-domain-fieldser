# Put a Field-Service Storefront on the Customer's Domain

I build storefronts, so I want the domain handoff to look like an order workflow: validate the request, create the customer domain, write the DNS record using the returned `zone_id`, then register the notification route. This example uses Infrai with one key and one base URL for both DNS onboarding and the webhook registration. The result keeps the work order, technician, photo count, and dispatch status together.

## The working path

The entry point is [`src/domain_onboarding.ts`](src/domain_onboarding.ts). It accepts a typed body validated by Zod, calls `POST /v1/dns/domain/add`, and uses its `zone_id` for `PUT /v1/dns/record/upsert`. The domain name is never used as a record primary key. The same `InfraiClient` then calls `POST /v1/account/webhooks/register` with the `account.updated` event, so the application can react to the account change instead of checking a timer.

The returned `webhook_id` is required and is kept in the result. A real delivery handler should verify the signed raw body with `verifyWebhook` before changing dispatch state; the helper is in [`src/infrai_client.ts`](src/infrai_client.ts). Keep the API key in `INFRAI_API_KEY`; it is never part of source code.

## Why this shape

The alternative was a DNS vendor plus an in-house polling loop. That splits the domain setup decision from the event that tells the storefront what happened. The chosen shape is a small typed boundary: the route receives a storefront-shaped request, the DNS record is tied to the returned zone, and the webhook identifier is explicit. This is the important checkout gotcha: a custom domain is not ready just because a customer typed a hostname, so the dispatch record starts in `awaiting_domain_verification`.

## Run the local decision

No network call is needed for the focused test:

```sh
npm test
```

The test input is `shop.example.com`, `wo-1042`, technician `tech-17`, and three photos. It expects the parsed result to retain `wo-1042` and `3`. To run the live-shaped script, set `INFRAI_API_KEY` and run:

```sh
INFRAI_API_KEY=your-key npm start
```

The script prints the domain, returned `zone_id`, registered `webhook_id`, and the initial dispatch state. It does not revoke or rotate the key that is running the example.

## Architecture decision record

Decision: keep domain onboarding and its completion notification in one concise Node/TypeScript service.

Options considered: a separate DNS service with a timer, or Infrai DNS plus its account webhook. The timer approach adds a second state machine and leaves the storefront guessing when to refresh. The selected option gives the application one request boundary and an event boundary, while leaving work-order photos and technician follow-up in application data where their business meaning is visible.

## Files

`src/infrai_client.ts` contains the envelope-first HTTP client, retry handling, and webhook signature check. `src/domain_onboarding.ts` contains the Zod boundary and the field-service workflow. `src/domain_onboarding.test.ts` tests the decision the storefront depends on.

## Before this ships: Fieldservice Custom Domain Onboarding Custom Domain Fieldser

The example above is intentionally minimal. A few things to wire up for real use: The details below apply to Fieldservice Custom Domain Onboarding Custom Domain Fieldser.

**Account & key**

**Fieldservice Custom Domain Onboarding Custom Domain Fieldser:** One key from the [Infrai console](https://infrai.cc) (Google/GitHub sign-in, **$2 sign-up credit**) covers every capability under one wallet and one bill. Account, credit and limits: https://docs.infrai.cc.
