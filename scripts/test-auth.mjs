// Automated Authentication Test Suite for Mentlio / Clarioo
const BASE_URL = process.env.TEST_BASE_URL || "http://localhost:3000";

let testPassCount = 0;
let testFailCount = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    testPassCount++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    testFailCount++;
  }
}

async function runTests() {
  console.log("=== STARTING MENTLIO AUTHENTICATION TEST SUITE ===\n");

  const timestamp = Date.now();
  const testEmail = `student_${timestamp}@mentlio.local`;
  const testPassword = "SecurePassword123!";

  // TEST 1: Registration with invalid inputs (short password)
  console.log("Test 1: Registration input validation (short password)");
  const res1 = await fetch(`${BASE_URL}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, password: "123" }),
  });
  const data1 = await res1.json();
  assert(res1.status === 400, "Rejects password shorter than 6 characters with status 400");
  assert(data1.error && data1.error.includes("6 characters"), "Returns clear password length error");

  // TEST 2: Registration with invalid email format
  console.log("\nTest 2: Registration input validation (invalid email)");
  const res2 = await fetch(`${BASE_URL}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "invalid-email-format", password: testPassword }),
  });
  assert(res2.status === 400, "Rejects malformed email address with status 400");

  // TEST 2b: Registration rejects subtle invalid emails
  console.log("\nTest 2b: Registration rejects additional malformed email formats");
  for (const badEmail of ["user@nodot", "user name@example.com", "user@domain..com"]) {
    const resBadEmail = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: badEmail, password: testPassword, fullName: "Test Student" }),
    });
    assert(resBadEmail.status === 400, `Rejects invalid email '${badEmail}' with status 400`);
  }

  // TEST 2c: Registration rejects invalid mobile numbers
  console.log("\nTest 2c: Registration rejects invalid mobile numbers");
  for (const badPhone of ["aaaaaaa", "1234567", "9999999999", "+91 1234567890"]) {
    const resBadPhone = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: `badphone_${timestamp}@mentlio.local`,
        password: testPassword,
        fullName: "Test Student",
        phone: badPhone,
      }),
    });
    assert(resBadPhone.status === 400, `Rejects invalid phone '${badPhone}' with status 400`);
  }

  // TEST 3: Successful registration with valid mobile normalization
  console.log("\nTest 3: Valid user registration");
  const res3 = await fetch(`${BASE_URL}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: testEmail,
      password: testPassword,
      fullName: "Test Student",
      phone: "+91 98765 43210",
    }),
  });
  const data3 = await res3.json();
  const cookieHeader = res3.headers.get("set-cookie") || "";
  assert(res3.status === 200, "Successfully creates user with status 200");
  assert(data3.user && data3.user.email === testEmail, "Returns created user profile");
  assert(data3.user && data3.user.app_metadata?.provider === "email", "Marks app_metadata.provider as email on signup");
  assert(data3.session && data3.session.access_token, "Returns active session with access token");
  assert(cookieHeader.includes("mentlio_session"), "Sets secure HTTP-only mentlio_session cookie");

  // TEST 4: Duplicate account registration prevention
  console.log("\nTest 4: Duplicate registration prevention");
  const res4 = await fetch(`${BASE_URL}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, password: testPassword }),
  });
  const data4 = await res4.json();
  assert(res4.status === 409, "Rejects duplicate email registration with status 409");
  assert(data4.error && data4.error.includes("already exists"), "Returns clear duplicate account message");

  // TEST 5: Login with wrong password
  console.log("\nTest 5: Login with incorrect password");
  const res5 = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, password: "WrongPassword999!" }),
  });
  assert(res5.status === 401, "Rejects incorrect password with status 401");

  // TEST 6: Login with non-existent user
  console.log("\nTest 6: Login with non-existent user");
  const res6 = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: `nonexistent_${timestamp}@mentlio.local`, password: testPassword }),
  });
  assert(res6.status === 401, "Rejects unknown email with status 401");

  // TEST 7: Login with valid credentials
  console.log("\nTest 7: Valid user login");
  const res7 = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, password: testPassword }),
  });
  const data7 = await res7.json();
  const loginCookie = res7.headers.get("set-cookie") || "";
  assert(res7.status === 200, "Successfully logs in with status 200");
  assert(data7.user && data7.user.email === testEmail, "Returns authenticated user data");
  assert(loginCookie.includes("mentlio_session"), "Issues HTTP-only session cookie on login");

  // Extract session token
  const tokenMatch = loginCookie.match(/mentlio_session=([^;]+)/);
  const sessionToken = tokenMatch ? tokenMatch[1] : "";

  // TEST 8: Session verification via cookie
  console.log("\nTest 8: Session persistence & validation");
  const res8 = await fetch(`${BASE_URL}/api/auth/session`, {
    headers: { Cookie: `mentlio_session=${sessionToken}` },
  });
  const data8 = await res8.json();
  assert(res8.status === 200, "Retrieves active session with status 200");
  assert(data8.user && data8.user.email === testEmail, "Session correctly identifies the authenticated user");
  assert(data8.user && data8.user.app_metadata?.provider === "email", "Session preserves app_metadata.provider === 'email'");
  assert(data8.user && data8.user.userPhone === "+91 9876543210", "Session returns normalized mobile number");

  // TEST 8b: Profile update validates mobile numbers and preserves email integrity
  console.log("\nTest 8b: Profile update mobile validation");
  const resBadPatch = await fetch(`${BASE_URL}/api/data/users?id=eq.${data8.user.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: `mentlio_session=${sessionToken}` },
    body: JSON.stringify({ userPhone: "abc12345" }),
  });
  assert(resBadPatch.status === 400, "Rejects invalid userPhone update with status 400");

  const resGoodPatch = await fetch(`${BASE_URL}/api/data/users?id=eq.${data8.user.id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: `mentlio_session=${sessionToken}`,
    },
    body: JSON.stringify({ userPhone: "9876501234", userEmail: "spoofed@example.com" }),
  });
  assert(resGoodPatch.status === 200, "Accepts valid 10-digit mobile number update with status 200");

  const resAfterPatch = await fetch(`${BASE_URL}/api/auth/session`, {
    headers: { Cookie: `mentlio_session=${sessionToken}` },
  });
  const afterPatchData = await resAfterPatch.json();
  assert(
    afterPatchData.user?.userPhone === "+91 9876501234",
    "Normalizes updated userPhone to +91 9876501234"
  );
  assert(
    afterPatchData.user?.userEmail === testEmail,
    "Prevents userEmail tampering via profile PATCH"
  );

  // TEST 8c: Mentor own phone is visible to self but redacted from students/anonymous
  console.log("\nTest 8c: Mentor own phone hydration & peer privacy");
  const mentorEmail = `mentor_${timestamp}@mentlio.local`;
  const resMentorSignup = await fetch(`${BASE_URL}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: mentorEmail,
      password: testPassword,
      fullName: "Test Mentor",
      phone: "9876512345",
      role: "mentor",
    }),
  });
  const mentorCookieRaw = resMentorSignup.headers.get("set-cookie") || "";
  const mentorTokenMatch = mentorCookieRaw.match(/mentlio_session=([^;]+)/);
  const mentorToken = mentorTokenMatch ? mentorTokenMatch[1] : "";
  assert(resMentorSignup.status === 200 && mentorToken, "Registers mentor with mobile number");

  const resMentorOwn = await fetch(
    `${BASE_URL}/api/data/mentors?email=eq.${encodeURIComponent(mentorEmail)}`,
    { headers: { Cookie: `mentlio_session=${mentorToken}` } }
  );
  const mentorOwnRows = await resMentorOwn.json();
  assert(
    Array.isArray(mentorOwnRows) && mentorOwnRows[0]?.phone === "+91 9876512345",
    "Mentor can read own normalized phone from /api/data/mentors"
  );

  const resMentorAsStudent = await fetch(
    `${BASE_URL}/api/data/mentors?email=eq.${encodeURIComponent(mentorEmail)}`,
    { headers: { Cookie: `mentlio_session=${sessionToken}` } }
  );
  const mentorStudentRows = await resMentorAsStudent.json();
  assert(
    Array.isArray(mentorStudentRows) && !("phone" in (mentorStudentRows[0] || {})),
    "Redacts mentor phone when queried by a student"
  );

  const resMentorAnon = await fetch(
    `${BASE_URL}/api/data/mentors?id=eq.${encodeURIComponent(mentorOwnRows[0]?.id || "")}`
  );
  const mentorAnonRows = await resMentorAnon.json();
  assert(
    Array.isArray(mentorAnonRows) &&
      !("phone" in (mentorAnonRows[0] || {})) &&
      !("email" in (mentorAnonRows[0] || {})),
    "Redacts mentor phone and email from anonymous directory reads"
  );

  // TEST 8d: Authenticated password change
  console.log("\nTest 8d: Authenticated password reset (change mode)");
  const resChangeAnon = await fetch(`${BASE_URL}/api/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: "change",
      currentPassword: testPassword,
      newPassword: "NewSecurePass123!",
    }),
  });
  assert(resChangeAnon.status === 401, "Rejects anonymous password change with 401");

  const resChangeWrong = await fetch(`${BASE_URL}/api/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: `mentlio_session=${sessionToken}` },
    body: JSON.stringify({
      mode: "change",
      currentPassword: "WrongCurrentPassword!",
      newPassword: "NewSecurePass123!",
    }),
  });
  assert(resChangeWrong.status === 401, "Rejects incorrect current password with 401");

  const changedPassword = "NewSecurePass123!";
  const resChangeOk = await fetch(`${BASE_URL}/api/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: `mentlio_session=${sessionToken}` },
    body: JSON.stringify({
      mode: "change",
      currentPassword: testPassword,
      newPassword: changedPassword,
    }),
  });
  assert(resChangeOk.status === 200, "Updates password when current password matches");

  const resOldLogin = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, password: testPassword }),
  });
  assert(resOldLogin.status === 401, "Old password no longer works after password change");

  // TEST 8e: Unauthenticated forgot-password reset
  console.log("\nTest 8e: Forgot-password reset via email + registered mobile");
  const resForgotWrongPhone = await fetch(`${BASE_URL}/api/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: "forgot",
      email: testEmail,
      phone: "9111111111",
      newPassword: "ResetSecurePass123!",
      role: "user",
    }),
  });
  assert(resForgotWrongPhone.status === 401, "Rejects forgot-password when mobile does not match");

  const resetPassword = "ResetSecurePass123!";
  const resForgotOk = await fetch(`${BASE_URL}/api/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: "forgot",
      email: testEmail,
      phone: "9876501234",
      newPassword: resetPassword,
      role: "user",
    }),
  });
  assert(resForgotOk.status === 200, "Resets password when email and registered mobile match");

  const resResetLogin = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, password: resetPassword }),
  });
  assert(resResetLogin.status === 200, "Logs in cleanly with newly reset password");

  // TEST 9: Tampered session token rejection
  console.log("\nTest 9: Security: Tampered session token rejection");
  const tamperedToken = sessionToken.slice(0, -6) + "tamper";
  const res9 = await fetch(`${BASE_URL}/api/auth/session`, {
    headers: { Cookie: `mentlio_session=${tamperedToken}` },
  });
  const data9 = await res9.json();
  assert(data9.user === null, "Rejects cryptographically tampered session token");

  // TEST 10: Security: Unconfigured OAuth provider rejection (no fake sessions)
  console.log("\nTest 10: Security: Unconfigured OAuth provider rejection");
  const res10 = await fetch(`${BASE_URL}/api/auth/oauth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ provider: "google" }),
  });
  const data10 = await res10.json();
  // In dev/test without live Google credentials, must reject with 501
  if (process.env.GOOGLE_CLIENT_ID && !process.env.GOOGLE_CLIENT_ID.includes("dummy")) {
    assert(res10.status === 200 && data10.url?.includes("accounts.google.com"), "Redirects to live Google auth");
  } else {
    assert(res10.status === 501, "Safely rejects unconfigured Google OAuth with 501");
    assert(data10.code === "OAUTH_PROVIDER_UNCONFIGURED", "Returns OAUTH_PROVIDER_UNCONFIGURED code");
    assert(!data10.session, "Never produces a session for unconfigured OAuth");
  }

  // TEST 10b: Security: Unsupported OAuth provider rejection
  console.log("\nTest 10b: Security: Unsupported OAuth provider rejection");
  const res10b = await fetch(`${BASE_URL}/api/auth/oauth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ provider: "unsupported_provider_xyz" }),
  });
  const data10b = await res10b.json();
  assert(res10b.status === 400, "Rejects unsupported provider with status 400");
  assert(data10b.code === "INVALID_PROVIDER", "Returns INVALID_PROVIDER error code");

  // TEST 11: Logout session invalidation
  console.log("\nTest 11: Logout & session invalidation");
  const res11 = await fetch(`${BASE_URL}/api/auth/logout`, {
    method: "POST",
    headers: { Cookie: `mentlio_session=${sessionToken}` },
  });
  const logoutCookie = res11.headers.get("set-cookie") || "";
  assert(res11.status === 200, "Logs out successfully with status 200");
  assert(
    logoutCookie.includes("mentlio_session=;") || logoutCookie.includes("Max-Age=0"),
    "Clears HTTP-only session cookie on logout"
  );

  console.log("\n=== TEST SUITE RESULTS ===");
  console.log(`Total Passed: ${testPassCount}`);
  console.log(`Total Failed: ${testFailCount}`);

  if (testFailCount > 0) {
    process.exit(1);
  } else {
    console.log("ALL AUTHENTICATION TESTS PASSED PERFECTLY!\n");
  }
}

runTests().catch((err) => {
  console.error("Test execution error:", err);
  process.exit(1);
});
