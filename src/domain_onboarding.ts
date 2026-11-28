import { z } from "zod";
import { InfraiClient } from "./infrai_client.ts";

export const onboardingBody = z.object({
  domain: z.string().min(3),
  storefrontUrl: z.string().url(),
  technicianId: z.string().min(1),
  workOrderId: z.string().min(1),
  photoCount: z.number().int().nonnegative()
});
export type OnboardingBody = z.infer<typeof onboardingBody>;

export async function onboardFieldServiceDomain(input: OnboardingBody, client: InfraiClient, webhookUrl: string) {
  const body = onboardingBody.parse(input);
  const domain = await client.addDomain(body.domain);
  await client.upsertRecord({ zone_id: domain.zone_id, record_type: "CNAME", name: body.domain, content: body.storefrontUrl, metadata: { work_order_id: body.workOrderId, technician_id: body.technicianId } });
  const webhook = await client.registerWebhook(webhookUrl);
  if (!webhook.webhook_id) throw new Error("Webhook registration did not return webhook_id");
  return { domain: body.domain, zone_id: domain.zone_id, webhook_id: webhook.webhook_id, dispatch: { work_order_id: body.workOrderId, technician_id: body.technicianId, photo_count: body.photoCount, status: "awaiting_domain_verification" } };
}

if (process.argv[1]?.endsWith("domain_onboarding.ts")) {
  const key = process.env.INFRAI_API_KEY;
  if (!key) throw new Error("Set INFRAI_API_KEY before running the example");
  const domain = process.env.INFRAI_DOMAIN ?? "example.com";
  const result = await onboardFieldServiceDomain({ domain, storefrontUrl: "https://storefront.example.com", technicianId: "tech-17", workOrderId: "wo-1042", photoCount: 3 }, new InfraiClient(key), "https://storefront.example.com/webhooks/infrai");
  console.log(JSON.stringify(result, null, 2));
}
