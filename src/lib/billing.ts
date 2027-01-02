import "server-only";
import mongoose from "mongoose";
import connectToDatabase from "@/lib/db";

export const plans = {
  Free: { cents: 0, seats: 5, teachers: 1 },
  Pro: { cents: 599, seats: 50, teachers: 1 },
  Academy: { cents: 1999, seats: 200, teachers: 5 },
};
export type Plan = keyof typeof plans;
type Subscription = {
  id: string;
  customer: string;
  status: string;
  livemode: boolean;
  metadata: { teacherId?: string };
  items: {data: {price: {currency:string; unit_amount:number; recurring?: {interval:string}}}[]};
};
type Account = {
  _id: string;
  customer: string;
  plan: Plan;
  status?: string;
  trialUsed?: boolean;
  sequence?: number;
};

export function billingReady() {
  return Boolean(process.env.STRIPE_TEST_SECRET_KEY?.startsWith("sk_test_") &&
    process.env.STRIPE_TEST_WEBHOOK_SECRET?.startsWith("whsec_"));
}

async function accounts() {
  await connectToDatabase();
  return mongoose.connection.db!.collection<Account>("test_subscriptions");
}

export async function accountFor(teacherId: string) {
  return (await accounts()).findOne({ _id: teacherId });
}

async function stripe<T>(path: string, params?: Record<string,string>, idempotency?: string): Promise<T> {
  if (!billingReady()) throw new Error("Stripe test mode is unavailable");
  const response = await fetch("https://api.stripe.com/v1/" + path, {
    method: params ? "POST" : "GET",
    cache: "no-store",
    headers: {
      Authorization: "Bearer " + process.env.STRIPE_TEST_SECRET_KEY,
      ...(idempotency && { "Idempotency-Key": idempotency })
    },
    body: params ? new URLSearchParams(params) : undefined,
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error("Stripe request failed: " + response.status);
  return response.json();
}

// Re-read Stripe's current state so delayed and duplicated events cannot
// restore a canceled subscription. A later refresh supersedes earlier reads.
export async function refreshSubscription(customer: string) {
  const store = await accounts();
  const account = await store.findOneAndUpdate({ customer }, { $inc: {sequence:1} }, {returnDocument:"after"});
  if (!account) return;
  const {data} = await stripe<{data:Subscription[]}>("subscriptions?status=all&limit=100&customer="+encodeURIComponent(customer));
  const own = data.filter(s => !s.livemode && s.customer===customer && s.metadata.teacherId===account._id);
  const current = own.find(s => ["active","trialing"].includes(s.status));
  const price = current?.items.data[0]?.price;
  const paid = price?.currency==="usd" && price.recurring?.interval==="month";
  const plan: Plan = paid && price.unit_amount===1999 ? "Academy" : paid && price.unit_amount===599 ? "Pro" : "Free";
  await store.updateOne({ _id: account._id, sequence: account.sequence }, {
    $set: {plan, status:current?.status ?? own[0]?.status ?? "none", ...(own.length>0 && {trialUsed:true})}
  });
}

export async function checkout(teacherId:string, plan:"Pro"|"Academy"|"portal", origin:string) {
  const store = await accounts();
  let account = await accountFor(teacherId);
  if (!account) {
    const customer = await stripe<{id:string}>("customers", {"metadata[teacherId]":teacherId}, "quiz-teacher-"+teacherId);
    account = await store.findOneAndUpdate({_id:teacherId},
      { $setOnInsert:{customer:customer.id,plan:"Free"} }, {upsert:true,returnDocument:"after"});
  }
  if (!account) throw new Error("Account unavailable");
  const customer = account.customer;
  const back = origin + "/teacher/plans";
  await refreshSubscription(customer);
  const fresh = await accountFor(teacherId);
  if (plan==="portal" || fresh?.plan!=="Free" || fresh.status==="past_due") {
    return stripe<{url:string}>("billing_portal/sessions", {customer,return_url:back+"?sync=1"});
  }
  // Reuse any pending checkout, including double clicks from another tab.
  const open = await stripe<{data:{url:string; id:string; metadata:{plan?:string}}[]}>("checkout/sessions?status=open&limit=10&customer="+customer);
  const pending = open.data.find(s=>s.metadata?.plan);
  if (pending?.metadata.plan===plan) return pending;
  if (pending) await stripe("checkout/sessions/"+pending.id+"/expire",{});
  const params: Record<string,string> = {
    mode:"subscription",customer,success_url:back+"?sync=1",cancel_url:back,
    "metadata[plan]":plan,"subscription_data[metadata][teacherId]":teacherId,
    "line_items[0][price_data][currency]":"usd",
    "line_items[0][price_data][recurring][interval]":"month",
    "line_items[0][price_data][unit_amount]":String(plans[plan].cents),
    "line_items[0][price_data][product_data][name]":"Quiz Companion "+plan,
    "line_items[0][quantity]":"1"
  };
  if (!fresh.trialUsed) params["subscription_data[trial_period_days]"]="14";
  return stripe<{url:string}>("checkout/sessions", params, "quiz-checkout-"+teacherId+"-"+(pending?.id ?? Math.floor(Date.now()/60000)));
}
