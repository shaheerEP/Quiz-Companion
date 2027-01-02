import mongoose, { type ClientSession } from "mongoose";
import { accountFor, billingReady, plans, type Plan } from "@/lib/billing";
import connectToDatabase from "@/lib/db";
import { Teacher } from "@/models/Teacher";
import { Student } from "@/models/Student";

interface Seat { _id: string; owner: string; accepted: boolean }
function seats() {
  return mongoose.connection.db!.collection<Seat>("academy_seats");
}

export async function accessFor(id: string): Promise<{ plan: Plan; owner: string }> {
  const billing = await accountFor(id);
  if (billing?.plan === "Academy") return {plan:"Academy", owner:id};
  const seat = await seats().findOne({_id:id,accepted:true});
  if (seat && (await accountFor(seat.owner))?.plan === "Academy") {
    return {plan:"Academy",owner:seat.owner};
  }
  return {plan:billing?.plan ?? "Free",owner:id};
}

// Limits are opt-in during the billing pilot. Existing students always keep access.
export function enforceLimits() {
  return billingReady() && process.env.STRIPE_TEST_ENFORCE_LIMITS === "true";
}

export async function mayUsePro(id: string) {
  return !enforceLimits() || (await accessFor(id)).plan !== "Free";
}

async function lockRoster(owner: string, session: ClientSession) {
  await mongoose.connection.db!.collection<{_id:string;version:number}>("academy_rosters")
    .updateOne({_id:owner},{$inc:{version:1}},{upsert:true,session});
}

async function enrolled(owner:string, session:ClientSession) {
  const team = await seats().find({owner,accepted:true},{session}).toArray();
  return Student.countDocuments({ teacherId: { $in:[owner,...team.map(s=>s._id)] } });
}

export async function canEnroll(id:string, session:ClientSession) {
  if (!enforceLimits()) return true;
  const {owner,plan}=await accessFor(id);
  await lockRoster(owner,session);
  return await enrolled(owner,session) < plans[plan].seats;
}

export async function academyOverview(id:string) {
  await connectToDatabase();
  const seat=await seats().findOne({_id:id});
  const account=await accountFor(id);
  const owner=account?.plan==="Academy"?id:seat?.owner;
  if(!owner) return { owner:false, members:[], invitation:null };
  const manager=await Teacher.findById(owner).select("username").lean();
  const subscribed=(await accountFor(owner))?.plan==="Academy";
  if (owner!==id) return {owner:false,members:[],invitation:{ name:manager?.username ?? "Academy", accepted:!!seat?.accepted, subscribed }};
  const roster=await seats().find({owner}).toArray();
  const members=await Promise.all(roster.map(async member=>{
    const teacher=await Teacher.findById(member._id).select("username").lean();
    const count=member.accepted?await Student.countDocuments({teacherId:member._id}):0;
    return { id:member._id, name:teacher?.username ?? "Removed teacher", accepted:member.accepted, count };
  }));
  return {owner:true, members, invitation:null};
}

export async function changeSeat(id:string, action:string, value:string) {
  const db=await connectToDatabase();
  return db.connection.transaction(async session=>{
    if(action==="invite") {
      if((await accountFor(id))?.plan!=="Academy") return "Academy plan required";
      const teacher=await Teacher.findOne({username:value}).select("_id").lean();
      if(!teacher || String(teacher._id)===id) return "Choose another teacher";
      const target=String(teacher._id);
      await lockRoster(id,session);
      if(await seats().countDocuments({owner:id},{session})>=4) return "All five seats are in use";
      if(await seats().findOne({_id:target},{session}) || (await accountFor(target))?.plan==="Academy") return "Teacher already has a seat or invite";
      await seats().insertOne({_id:target,owner:id,accepted:false},{session});
    } else if(action==="remove" || action==="leave") {
      const filter=action==="remove"?{owner:id,_id:value}:{_id:id};
      const member=await seats().findOne(filter,{session});
      if (!member) return "Seat unavailable";
      await lockRoster(member.owner,session);
      await seats().deleteOne(filter,{session});
    } else if(action==="accept") {
      const member=await seats().findOne({_id:id,accepted:false},{session});
      if(!member || (await accountFor(member.owner))?.plan!=="Academy") return "Invite unavailable";
      if((await accountFor(id))?.plan==="Academy") return "You manage an academy";
      await lockRoster(member.owner,session);
      const count=await enrolled(member.owner,session);
      if(count+await Student.countDocuments({teacherId:id})>plans.Academy.seats) return "Student limit reached";
      await seats().updateOne({_id:id},{$set:{accepted:true}},{session});
    } else return "Unknown action";
    return "";
  });
}
