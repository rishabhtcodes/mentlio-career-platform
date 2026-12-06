/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { LuChevronRight, LuEye, LuEyeOff, LuInfo, LuLoader } from "react-icons/lu";
import { AnimatedGradientTextDemo } from "@/app/auth/_components/GerdaientText";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MarqueeDemo } from "../auth/_components/MarqueeLogin";
import { validateEmail } from "@/lib/validation/contact";
import { PasswordResetDialog } from "@/components/auth/PasswordResetDialog";

export default function MentorAuthPage() {
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  // signup - create account, signin - login
  const [isSignup, setIsSignup] = useState<boolean>(false);
  const [resetOpen, setResetOpen] = useState<boolean>(false);
  const supabase = createClient();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const errParam = params.get("error");
    if (errParam) {
      setError(errParam);
    }
  }, []);

  async function HandleAuth(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setError("");

    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      setError(emailCheck.error);
      return;
    }

    if (isSignup) {
      const trimmedName = fullName.trim();
      if (trimmedName.length < 2) {
        setError("Please enter your full name (at least 2 characters).");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
      }
    } else if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email: emailCheck.normalized,
          password,
          options: {
            data: { role: "mentor", full_name: fullName.trim() },
            emailRedirectTo: `${window.location.origin}/email-verified`,
          },
        });

        if (error) throw error;
        if (data.user && !data.session) {
          setError("Please check your email for verification link");
          return;
        }
        if (data.session) {
          toast.success("Mentor account created! Completing your profile...");
          router.push("/auth-mentor/callback");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: emailCheck.normalized,
          password,
        });

        if (error) throw error;
        if (data.session) {
          const resolvedRole =
            (data.user as any)?.role || data.user?.user_metadata?.role;
          if (resolvedRole === "mentor") {
            router.push("/auth-mentor/callback");
          } else {
            toast.info("Student account detected — opening Student Portal.");
            router.push("/auth/callback");
          }
        }
      }
    } catch (err: any) {
      setError(err.error_description || err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <main className="flex min-h-screen lg:flex-row gap-10">
        {/* LEFT SIDE */}
        <div className="hidden lg:block h-screen w-[56%] bg-slate-900 relative">
          {/* Cosmic Aurora */}
          <div
            className="absolute inset-0 z-0"
            style={{
              backgroundImage: `
        radial-gradient(ellipse at 20% 30%, rgba(56, 189, 248, 0.4) 0%, transparent 60%),
        radial-gradient(ellipse at 80% 70%, rgba(139, 92, 246, 0.3) 0%, transparent 70%),
        radial-gradient(ellipse at 60% 20%, rgba(236, 72, 153, 0.25) 0%, transparent 50%),
        radial-gradient(ellipse at 40% 80%, rgba(34, 197, 94, 0.2) 0%, transparent 65%)
      `,
            }}
          />
          <div className="absolute top-[12%] left-1/2 -translate-x-1/2 -translate-y-1/2">
            <AnimatedGradientTextDemo />
          </div>
          <div className="absolute inset-0 ">
            <Image
              src="/clarioWhite.png"
              alt="Mentlio"
              width={100}
              height={100}
              className="absolute top-[28%] left-1/2 -translate-x-1/2 -translate-y-1/2"
            />
          </div>

          <div className="absolute top-[48%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-full ">
            <h1 className="text-[54px] font-bold text-white/70 font-sora tracking-tight text-center leading-tight">
              &quot;Empowering minds through <br />{" "}
              <span className="">your experience</span>&quot;
            </h1>
          </div>

          <div className="w-[99%] mx-auto absolute bottom-2">
            <MarqueeDemo />
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="flex-1 py-8 px-4">
          <div className="w-full h-full flex flex-col items-center justify-center">
            <Link href="/web">
              <div className="flex items-center mb-10">
                <Image
                  src="/clarioBlack.png"
                  alt="logo"
                  width={80}
                  height={80}
                />

                <h1 className="font-raleway text-3xl font-bold">Mentlio</h1>
              </div>
            </Link>

            <p className="text-center -mt-8 mb-10 font-raleway text-2xl font-semibold">
              Mentor Portal
            </p>

            <p className="font-inter text-lg font-light mb-7">
              {" "}
              Continue with{" "}
              <span className="font-medium font-raleway text-blue-500 ml-2">
                {isSignup ? "Creating Account" : "Logging In"}
              </span>
            </p>

            <form
              onSubmit={HandleAuth}
              noValidate
              className="flex flex-col gap-4 w-full max-w-[320px] mx-auto"
            >
              {isSignup && (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="mentor-fullname" className="font-inter text-xs text-muted-foreground">
                    Full Name
                  </Label>
                  <Input
                    id="mentor-fullname"
                    placeholder="Enter your full name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (error) setError("");
                    }}
                    className="w-full rounded border"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="mentor-email" className="font-inter text-xs text-muted-foreground">
                  Email
                </Label>
                <Input
                  id="mentor-email"
                  placeholder="Enter your email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  className="w-full rounded border"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="mentor-password" className="font-inter text-xs text-muted-foreground">
                    Password
                  </Label>
                  {!isSignup && (
                    <button
                      type="button"
                      onClick={() => setResetOpen(true)}
                      className="text-xs font-inter text-blue-600 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Input
                    id="mentor-password"
                    placeholder={isSignup ? "Create a password (min. 6 chars)" : "Enter your password"}
                    type={showPassword ? "text" : "password"}
                    autoComplete={isSignup ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError("");
                    }}
                    className="w-full rounded border pr-10"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showPassword ? <LuEyeOff size={16} /> : <LuEye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-inter text-red-700 flex items-start gap-2"
                >
                  <LuInfo className="shrink-0 mt-0.5" size={14} />
                  <span>{error}</span>
                </div>
              )}

              <Button
                type="submit"
                className="rounded border font-raleway cursor-pointer bg-black text-white hover:bg-neutral-800 w-full py-2.5 mt-1"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LuLoader className="animate-spin mr-2" />
                    {isSignup ? "Signing up..." : "Signing in..."}
                  </>
                ) : (
                  <>
                    {isSignup ? "Sign Up" : "Sign In"}
                    <LuChevronRight className="ml-1" />
                  </>
                )}
              </Button>

              <p className="font-inter text-sm font-light text-center">
                {isSignup
                  ? "Already have an account?"
                  : "Don't have an account?"}{" "}
                <button
                  type="button"
                  className="font-medium text-blue-500 text-sm font-raleway cursor-pointer hover:underline"
                  onClick={() => {
                    setIsSignup(!isSignup);
                    setError("");
                  }}
                >
                  {isSignup ? "Sign In" : "Sign Up"}
                </button>
              </p>

              <p className="text-xs font-medium pt-2 text-center text-muted-foreground">
                Are you a Student?{" "}
                <Link
                  href="/auth"
                  className="text-blue-500 cursor-pointer hover:underline"
                >
                  Go to Student Sign In
                </Link>
              </p>
            </form>
            <PasswordResetDialog
              open={resetOpen}
              onOpenChange={setResetOpen}
              defaultEmail={email}
              role="mentor"
              onSuccess={(resetEmail) => {
                setEmail(resetEmail);
                setPassword("");
                setError("");
              }}
            />
          </div>
        </div>
      </main>
    </section>
  );
}
