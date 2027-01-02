import { createHmac, timingSafeEqual } from "node:crypto";
import { billingReady, refreshSubscription } from "@/lib/billing";

export async function POST(req: Request) {
  if (!billingReady()) return new Response(null,{status:503});
  const parts=(req.headers.get("stripe-signature") || "").split(",");
  const timestamp=parts.find(s=>s.startsWith("t="))?.slice(2);
  if (!timestamp || !/^\d+$/.test(timestamp) || Math.abs(Date.now()/1000-Number(timestamp))>300) {
    return new Response(null,{status:400});
  }
  const raw=await req.text();
  const expected=createHmac("sha256",process.env.STRIPE_TEST_WEBHOOK_SECRET!).update(timestamp+"."+raw).digest();
  if(!parts.some(s=>/^v1=[a-f0-9]{64}$/.test(s) && timingSafeEqual(expected,Buffer.from(s.slice(3),"hex")))) {
    return new Response(null,{status:400});
  }
  const event=JSON.parse(raw);
  if(!event.livemode && (event.type.startsWith("customer.subscription.") || event.type==="checkout.session.completed")) {
    const customer=event.data.object.customer;
    if(typeof customer==="string") await refreshSubscription(customer);
  }
  return new Response(null,{status:204});
}
