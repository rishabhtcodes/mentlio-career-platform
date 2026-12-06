import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getServerSession } from "@/lib/auth/session";
import { getTable, mutateTable } from "@/lib/auth/db";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { validateEmail, validateMobileNumber } from "@/lib/validation/contact";

function safeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mode, email, phone, currentPassword, newPassword, role } = body ?? {};

    if (!newPassword || typeof newPassword !== "string" || newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters long." },
        { status: 400 }
      );
    }
    if (newPassword.length > 128) {
      return NextResponse.json(
        { error: "Password must be 128 characters or fewer." },
        { status: 400 }
      );
    }

    // Authenticated password change / reset (from profile security section)
    if (mode === "change") {
      const session = await getServerSession();
      if (!session || !session.userId) {
        return NextResponse.json(
          { error: "Authentication required to change password." },
          { status: 401 }
        );
      }

      if (!currentPassword || typeof currentPassword !== "string") {
        return NextResponse.json(
          { error: "Please enter your current password." },
          { status: 400 }
        );
      }

      const tableName = session.role === "mentor" ? "mentors" : "users";
      const rows = getTable(tableName);
      const account = rows.find((r) => String(r.id) === String(session.userId));

      if (!account || !account.passwordHash || typeof account.passwordHash !== "string") {
        return NextResponse.json(
          { error: "Password change is unavailable for this account." },
          { status: 400 }
        );
      }

      const validCurrent = await verifyPassword(currentPassword, account.passwordHash);
      if (!validCurrent) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 401 }
        );
      }

      const nextHash = await hashPassword(newPassword);
      mutateTable(tableName, (current) =>
        current.map((item) =>
          String(item.id) === String(account.id)
            ? { ...item, passwordHash: nextHash, updated_at: new Date().toISOString() }
            : item
        )
      );

      return NextResponse.json({
        success: true,
        message: "Your password has been updated successfully.",
      });
    }

    // Unauthenticated forgot-password reset: requires matching email + registered mobile number
    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      return NextResponse.json({ error: emailCheck.error }, { status: 400 });
    }

    const phoneCheck = validateMobileNumber(phone, { required: true });
    if (!phoneCheck.valid) {
      return NextResponse.json({ error: phoneCheck.error }, { status: 400 });
    }

    const normalizedEmail = emailCheck.normalized;
    const users = getTable("users");
    const mentors = getTable("mentors");

    let targetTable: "users" | "mentors" = "users";
    let foundAccount: Record<string, any> | undefined;

    if (role === "mentor") {
      foundAccount = mentors.find(
        (m) => String(m.email || "").toLowerCase() === normalizedEmail
      );
      targetTable = "mentors";
    } else {
      foundAccount = users.find(
        (u) => String(u.userEmail || "").toLowerCase() === normalizedEmail
      );
      if (!foundAccount) {
        foundAccount = mentors.find(
          (m) => String(m.email || "").toLowerCase() === normalizedEmail
        );
        if (foundAccount) targetTable = "mentors";
      }
    }

    const storedRawPhone =
      targetTable === "users" ? foundAccount?.userPhone : foundAccount?.phone;
    const storedPhoneCheck = storedRawPhone
      ? validateMobileNumber(String(storedRawPhone), { required: false })
      : null;
    const storedNormalizedPhone =
      storedPhoneCheck && storedPhoneCheck.valid ? storedPhoneCheck.normalized : "";

    const mismatch =
      !foundAccount ||
      !storedNormalizedPhone ||
      !safeEquals(storedNormalizedPhone, phoneCheck.normalized);

    if (mismatch) {
      // Equalize scrypt work so invalid guesses don't leak account existence via timing
      await verifyPassword(newPassword, `${"0".repeat(32)}:${"0".repeat(128)}`);
      return NextResponse.json(
        {
          error:
            "Email and registered mobile number do not match our records.",
        },
        { status: 401 }
      );
    }

    const nextHash = await hashPassword(newPassword);
    mutateTable(targetTable, (current) =>
      current.map((item) =>
        String(item.id) === String(foundAccount!.id)
          ? { ...item, passwordHash: nextHash, updated_at: new Date().toISOString() }
          : item
      )
    );

    return NextResponse.json({
      success: true,
      message: "Password reset successfully! You can now sign in with your new password.",
    });
  } catch (err: any) {
    console.error("Password reset error:", err);
    return NextResponse.json(
      { error: "Unable to reset password right now. Please try again." },
      { status: 500 }
    );
  }
}
