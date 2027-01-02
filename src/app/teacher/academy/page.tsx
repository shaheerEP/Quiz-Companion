import { redirect } from "next/navigation";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { getTeacherId } from "@/lib/auth-helpers";
import { academyOverview, changeSeat } from "@/lib/academy";
import Navbar from "@/components/Navbar";

async function update(form:FormData) {
  "use server";
  const id=await getTeacherId(true);
  if(!id) redirect("/login");
  const action=String(form.get("action"));
  const value=String(form.get("value") ?? "").trim();
  const error=await changeSeat(id,action,value);
  revalidatePath("/teacher/academy");
  redirect("/teacher/academy"+(error?"?message="+encodeURIComponent(error):""));
}

const button="flex items-center px-4 min-h-11 font-semibold rounded-xl bg-indigo-600 text-white";
export default async function Academy({searchParams}:{searchParams:Promise<{message?:string}>}){
  const id=await getTeacherId(true);
  if(!id) redirect("/login");
  const {owner,members,invitation}=await academyOverview(id);
  const {message}=await searchParams;
  return <>
    <Navbar/>
    <main className="p-5 mx-auto w-full max-w-2xl space-y-5">
      <Link href="/teacher/plans">← Plans</Link>
      <h1 className="text-2xl font-bold">Academy</h1>
      {message && <p role="status">{message.slice(0,90)}</p>}
      {owner ? <>
        <h2 className="font-semibold">Teacher seats · {members.length+1}/5</h2>
        <form action={update} className="flex flex-wrap gap-2">
          <input name="value" required maxLength={100} placeholder="Teacher username" aria-label="Teacher username" className="bg-white dark:bg-gray-900 rounded-xl p-3 min-w-0 flex-1"/>
          <button className={button} name="action" value="invite">Invite</button>
        </form>
        {members.map(member=><form action={update} key={member.id} className="rounded-2xl p-4 bg-white dark:bg-gray-900 flex items-center gap-2">
          <div className="grow min-w-0"><b className="break-words">{member.name}</b><p className="text-sm">{member.accepted?member.count+" students":"Invited"}</p></div>
          <input type="hidden" name="value" value={member.id}/>
          <button name="action" value="remove" className="min-h-11 text-rose-600">{member.accepted?"Remove":"Cancel"}</button>
        </form>)}
        <p className="text-sm">Teachers accept invitations under Plans → Academy.</p>
      </> : invitation ? <form className="space-y-4" action={update}>
        <h2 className="text-lg font-semibold">{invitation.name} · {invitation.accepted?"Member":"Invitation"}</h2>
        <p>The owner can see your student count. Each teacher manages their own roster.</p>
        {!invitation.subscribed && <p>Plan inactive</p>}
        <div className="flex gap-4">
          {!invitation.accepted && invitation.subscribed && <button className={button} name="action" value="accept">Join</button>}
          <button className="min-h-11" name="action" value="leave">{invitation.accepted?"Leave":"Decline"}</button>
        </div>
      </form> : <Link className={button} href="/teacher/plans">Compare plans</Link>}
    </main>
  </>;
}
