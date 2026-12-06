/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Image from "next/image";
import { MarqueeDemo } from "./_components/MarqueeLogin";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { LuChevronRight, LuEye, LuEyeOff, LuInfo, LuLoader } from "react-icons/lu";
import { AnimatedGradientTextDemo } from "./_components/GerdaientText";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { validateEmail } from "@/lib/validation/contact";
import { PasswordResetDialog } from "@/components/auth/PasswordResetDialog";

export default function AuthPage() {
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);
  const [oauthLoading, setOauthLoading] = useState<string | null>(null);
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

  const handleLogin = async (provider: "google" | "discord" | "slack_oidc") => {
    setError("");
    setOauthLoading(provider);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            role: "user",
          },
        },
      });

      if (error) {
        console.error("Login error:", error.message);
        setError(error.message);
        toast.error(error.message);
      }
    } finally {
      setOauthLoading(null);
    }
  };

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
            emailRedirectTo: `${window.location.origin}/email-verified`,
            data: { role: "user", full_name: fullName.trim() },
          },
        });

        if (error) throw error;
        if (data.user && !data.session) {
          setError("Please check your email for verification link");
          return;
        }
        if (data.session) {
          toast.success("Account created! Completing your setup...");
          router.push("/auth/callback");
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
            toast.info("Mentor account detected — opening Mentor Portal.");
            router.push("/auth-mentor/callback");
          } else {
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
        <div className="flex-1 py-8 px-4">
          <div className="w-full h-full flex flex-col items-center justify-center">
            <div className="flex items-center mb-10 cursor-pointer">
              <Link href="/web">
                <Image
                  src="/clarioBlack.png"
                  alt="logo"
                  width={80}
                  height={80}
                />
              </Link>

              <h1 className="font-raleway text-3xl font-bold">Mentlio</h1>
            </div>
            <div className="flex items-center">
              <hr className="w-[40px]" />
              <p className="text-center mb-6 text-sm font-inter whitespace-nowrap">
                Continue using Mentlio with your favorite provider{" "}
              </p>
              <hr className="w-[40px]" />
            </div>
            <div className="flex flex-col gap-3">
              <Button
                type="button"
                disabled={!!oauthLoading || loading}
                className="font-inter text-sm tracking-wide bg-blue-50 text-black rounded border shadow-sm hover:bg-blue-100 hover:scale-105 hover:border-blue-400 cursor-pointer w-[280px] py-5"
                onClick={() => handleLogin("google")}
              >
                <Image
                  src="/search.png"
                  alt="Google"
                  width={25}
                  height={25}
                  className="mr-5"
                />{" "}
                {oauthLoading === "google" ? "Connecting..." : "continue with Google"}
              </Button>
              <Button
                type="button"
                disabled={!!oauthLoading || loading}
                className="font-inter text-sm tracking-wide bg-blue-50 text-black rounded border shadow-sm hover:bg-blue-100 hover:scale-105 hover:border-blue-400 cursor-pointer w-[280px] py-5"
                onClick={() => handleLogin("discord")}
              >
                <Image
                  src="/discord.png"
                  alt="Discord"
                  width={25}
                  height={25}
                  className="mr-5"
                />{" "}
                {oauthLoading === "discord" ? "Connecting..." : "continue with Discord"}
              </Button>
              <Button
                type="button"
                disabled={!!oauthLoading || loading}
                className="font-inter text-sm tracking-wide bg-blue-50 text-black rounded border shadow-sm hover:bg-blue-100 hover:scale-105 hover:border-blue-400 cursor-pointer w-[280px] py-5"
                onClick={() => handleLogin("slack_oidc")}
              >
                <Image
                  src="/slack.png"
                  alt="Slack"
                  width={25}
                  height={25}
                  className="mr-5"
                />{" "}
                {oauthLoading === "slack_oidc" ? "Connecting..." : "continue with Slack"}
              </Button>
            </div>

            <div className="flex items-center my-4">
              <hr className="w-[60px] border-border" />
              <p className="text-center px-3 text-xs font-inter text-muted-foreground uppercase tracking-wider">
                Or continue with email
              </p>
              <hr className="w-[60px] border-border" />
            </div>

            <form
              onSubmit={HandleAuth}
              noValidate
              className="flex flex-col gap-4 w-full max-w-[320px] mx-auto"
            >
              {isSignup && (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="auth-fullname" className="font-inter text-xs text-muted-foreground">
                    Full Name
                  </Label>
                  <Input
                    id="auth-fullname"
                    placeholder="Enter your full name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (error) setError("");
                    }}
                    className="w-full rounded border px-3 py-2 text-sm"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="auth-email" className="font-inter text-xs text-muted-foreground">
                  Email
                </Label>
                <Input
                  id="auth-email"
                  placeholder="Enter your email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  className="w-full rounded border px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="auth-password" className="font-inter text-xs text-muted-foreground">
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
                    id="auth-password"
                    placeholder={isSignup ? "Create a password (min. 6 chars)" : "Enter your password"}
                    type={showPassword ? "text" : "password"}
                    autoComplete={isSignup ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError("");
                    }}
                    className="w-full rounded border px-3 py-2 pr-10 text-sm"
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
                className="rounded border font-sora cursor-pointer bg-black text-white hover:bg-neutral-800 w-full py-2.5 mt-1"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LuLoader className="animate-spin mr-2" />
                    {isSignup ? "Creating account..." : "Signing in..."}
                  </>
                ) : (
                  <>
                    <span>{isSignup ? "Sign Up" : "Sign In"}</span>
                    <LuChevronRight className="ml-1" />
                  </>
                )}
              </Button>

              <p className="font-inter text-xs font-light text-center">
                {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
                <button
                  type="button"
                  className="font-medium text-blue-500 cursor-pointer hover:underline"
                  onClick={() => {
                    setIsSignup(!isSignup);
                    setError("");
                  }}
                >
                  {isSignup ? "Sign In" : "Sign Up"}
                </button>
              </p>

              <p className="text-xs font-medium pt-2 pb-6 text-center text-muted-foreground">
                Are you a Mentor?{" "}
                <Link
                  href="/auth-mentor"
                  className="text-blue-500 cursor-pointer hover:underline"
                >
                  Click here!
                </Link>
              </p>
            </form>
            <PasswordResetDialog
              open={resetOpen}
              onOpenChange={setResetOpen}
              defaultEmail={email}
              role="user"
              onSuccess={(resetEmail) => {
                setEmail(resetEmail);
                setPassword("");
                setError("");
              }}
            />
          </div>
        </div>
        {/* RIGHT SIDE */}
        <div className="hidden lg:block h-screen w-[55%] bg-blue-700 relative">
          <div
            className="absolute inset-0 z-0"
            style={{
              background: `
        radial-gradient(ellipse 80% 60% at 70% 20%, rgba(90, 70, 200, 0.85), transparent 70%),
        radial-gradient(ellipse 70% 60% at 20% 80%, rgba(40, 120, 220, 0.75), transparent 70%),
        radial-gradient(ellipse 65% 55% at 60% 65%, rgba(0, 180, 255, 0.55), transparent 70%),
        radial-gradient(ellipse 65% 40% at 50% 60%, rgba(180, 60, 200, 0.45), transparent 70%),
        linear-gradient(180deg, #0f172a 0%, #1e293b 100%)
      `,
            }}
          />

          <div className="absolute top-[16%] left-1/2 -translate-x-1/2 -translate-y-1/2">
            <AnimatedGradientTextDemo />
          </div>
          <div className="absolute inset-0 ">
            <Image
              src="/clarioWhite.png"
              alt="Mentlio"
              width={100}
              height={100}
              className="absolute top-[32%] left-1/2 -translate-x-1/2 -translate-y-1/2"
            />
          </div>

          <div className="absolute top-[48%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-full ">
            <h1 className="text-[58px] font-bold text-white/70 font-sora tracking-wide text-center leading-tight">
              “Clarity Today, <br /> <span className="">Success Tomorrow.</span>
              ”
            </h1>
          </div>

          <div className="w-[99%] mx-auto absolute bottom-2">
            <MarqueeDemo />
          </div>
        </div>
      </main>
    </section>
  );
}
