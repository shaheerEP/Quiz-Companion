import { accessFor, enforceLimits } from "@/lib/academy";
import { redirect } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { getTeacherId } from "@/lib/auth-helpers";
import { accountFor, billingReady, plans, refreshSubscription, type Plan } from "@/lib/billing";

export default async function Plans({searchParams}:{searchParams:Promise<{sync?:string;failed?:string}>}) {
  const teacherId=await getTeacherId(true);
  if(!teacherId) redirect("/login");
  const ready=billingReady();
  let account=await accountFor(teacherId);
  const query=await searchParams;
  let failed=Boolean(query.failed);
  if (ready && account && query.sync) {
    try {await refreshSubscription(account.customer);account=await accountFor(teacherId);}
    catch {failed=true;}
  }
  const access = await accessFor(teacherId);
  const current=access.plan;
  return <>
    <Navbar/>
    <main className="w-full max-w-5xl mx-auto p-5 space-y-6">
      <Link href="/teacher" className="font-semibold">← Class</Link>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Plans</h1>
        <Link href="/teacher/academy" className="bg-indigo-600 px-4 py-3 rounded-xl text-white font-semibold">Academy · Seats</Link>
      </div>
      {!enforceLimits() && <p className="text-sm">Preview · Classroom limits are off.</p>}
      {access.owner!==teacherId && <p>Academy seat · Your personal billing is separate.</p>}
      <p className="text-sm">{ready ? "Stripe test mode · USD · No real charges" : "Preview · Test checkout is not configured"}</p>
      {failed && <p role="alert">Could not connect to Stripe. Try again.</p>}
      <form method="post" action="/api/billing" className="grid sm:grid-cols-3 gap-4">
        {(Object.keys(plans) as Plan[]).map(name=>{
          const plan=plans[name];
          return <section key={name} className="rounded-3xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
            <h2 className="font-bold text-xl">{name}</h2>
            <div><b className="text-3xl">${(plan.cents/100).toFixed(2)}</b> / month</div>
            <p>{plan.teachers} {plan.teachers===1?"teacher":"teachers"} · {plan.seats} students</p>
            <p className="text-sm">{name==="Free"?"Lessons and practice":name==="Pro"?"Group games and reports":"Teacher seats and class reports"}</p>
            {current===name ? <b className="block text-teal-600">Current {account?.status==="trialing"?"· Trial":""}</b> :
            name!=="Free" && current==="Free" && <button disabled={!ready} name="plan" value={name} className="bg-indigo-600 px-4 py-3 rounded-xl text-white font-bold disabled:opacity-50">{account?.trialUsed?"Subscribe":"Try 14 days"}</button>}
          </section>;
        })}
        {account && ready && <button name="plan" value="portal" className="font-bold py-3">Manage subscription</button>}
      </form>
    </main>
  </>;
}
