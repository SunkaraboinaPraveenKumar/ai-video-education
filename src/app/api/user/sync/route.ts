import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { email, name } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const existingUser = await db.select().from(users).where(eq(users.email, email));

    if (existingUser.length === 0) {
      await db.insert(users).values({
        email,
        name,
        credits: 2,
      });
      return NextResponse.json({ message: "User created" }, { status: 201 });
    }

    return NextResponse.json({ message: "User exists" }, { status: 200 });
  } catch (error) {
    console.error("User sync error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
