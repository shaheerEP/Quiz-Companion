import { NextResponse } from "next/server";
import { getTeacherId } from "@/lib/auth-helpers";
import { billingReady, checkout } from "@/lib/billing";

export async function POST(req: Request) {
  const teacherId=await getTeacherId(true);
  if(!teacherId) return new NextResponse(null,{status:403});
  const origin = req.headers.get("origin");
  if (!origin || !/^https?:\/\//.test(origin)) return new NextResponse(null, { status: 403 });
  const source = new URL(origin);
  if (source.host !== req.headers.get("host") ||
      (source.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(source.hostname))) {
    return new NextResponse(null, { status: 403 });
  }
  const plan = (await req.formData()).get("plan");
  if(!billingReady() || (plan!=="Pro" && plan!=="Academy" && plan!=="portal")) return new NextResponse(null,{status:400});
  try {
    const result = await checkout(teacherId,plan,origin);
    return NextResponse.redirect(result.url,303);
  } catch {
    return NextResponse.redirect(origin+"/teacher/plans?failed=1",303);
  }
}
