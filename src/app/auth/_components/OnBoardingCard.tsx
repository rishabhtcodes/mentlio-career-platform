/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// import { Textarea } from "@/components/ui/textarea";
import { StepIndicator } from "./stepIndicator";
import { Calendar, Copy, Loader2, Share2, Star, UserPlus } from "lucide-react";
import { toast } from "sonner";
import {
  LuActivity,
  LuChevronLeft,
  LuChevronRight,
  LuLoader,
} from "react-icons/lu";
import Image from "next/image";
import { useUserData } from "@/context/UserDataProvider";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { validateEmail, validateMobileNumber } from "@/lib/validation/contact";

type Profession =
  | "12th Student"
  | "Diploma"
  | "Graduate"
  // | "Postgraduate"
  | "Working professional";

const PROFESSION_OPTIONS: Profession[] = [
  "12th Student",
  "Diploma",
  "Graduate",
  "Working professional",
];

const FOCUS_BY_PROFESSION: Record<Profession, string[]> = {
  "12th Student": [
    "Crack competitive exams",
    "Choose Career paths",
    "Skill building",
    "Others",
  ],
  Diploma: [
    "Job/Internship opportunities",
    "Career/ Path guidance",
    "Skill building",
    "Others",
  ],
  Graduate: [
    "Job/Internship opportunities",
    "Career/ Path guidance",
    "Skill building",
    "Others",
  ],
  // Postgraduate: ["Research opportunities", "Higher studies", "Job placement"],
  "Working professional": [
    "Career growth",
    "Career/ Path guidance",
    "Skill building",
    "Others",
  ],
};

type FormData = {
  // Step 1
  name?: string;
  dob: string;
  phone: string;
  institution: string;
  // Step 2
  profession?: Profession;
  // Step 3
  focus?: string;
  // Step 4
  referralSource?: string;
  // Step 5
  invites: string[];
};

function isValidDob(dob: string): { valid: boolean; error?: string } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
    return { valid: false, error: "Please select your date of birth." };
  }
  const parsed = new Date(`${dob}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return { valid: false, error: "Please enter a valid date of birth." };
  }
  const year = parsed.getUTCFullYear();
  const now = new Date();
  if (year < 1920 || parsed > now) {
    return { valid: false, error: "Date of birth cannot be in the future." };
  }
  const minAgeDate = new Date(now.getUTCFullYear() - 10, now.getUTCMonth(), now.getUTCDate());
  if (parsed > minAgeDate) {
    return { valid: false, error: "You must be at least 10 years old to register." };
  }
  return { valid: true };
}

export function OnboardingCard() {
  const [step, setStep] = useState<number>(1);
  const [busy, setBusy] = useState<boolean>(false);
  const [emailInput, setEmailInput] = useState<string>("");
  const [referralLink, setReferralLink] = useState<string>("");
  const [touchedStep1, setTouchedStep1] = useState<boolean>(false);
  const { user, ensureUserInDB } = useUserData();

  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [isEmailProvider, setIsEmailProvider] = useState(false);

  useEffect(() => {
    // read from localStorage once on mount
    const stored = localStorage.getItem("emailProvider");
    setIsEmailProvider(stored === "true");
  }, []);

  const [data, setData] = useState<FormData>({
    name: "",
    dob: "",
    phone: "",
    institution: "",
    profession: undefined,
    focus: undefined,
    referralSource: "",
    invites: [],
    // calendarConnected: false,
  });

  useEffect(() => {
    if (user?.userName && !data.name) {
      setData((prev) => ({ ...prev, name: prev.name || user.userName }));
    }
  }, [user?.userName]);

  const focusOptions = useMemo(() => {
    return data.profession ? FOCUS_BY_PROFESSION[data.profession] : [];
  }, [data.profession]);

  const step1Errors = useMemo(() => {
    const errors: { name?: string; dob?: string; phone?: string; institution?: string } = {};
    if (isEmailProvider && (data.name || "").trim().length < 2) {
      errors.name = "Please enter your full name (at least 2 characters).";
    }
    const dobCheck = isValidDob(data.dob);
    if (!dobCheck.valid) errors.dob = dobCheck.error;
    const phoneCheck = validateMobileNumber(data.phone);
    if (!phoneCheck.valid) errors.phone = phoneCheck.error;
    if (data.institution.trim().length < 3) {
      errors.institution = "Please enter your school or college name (at least 3 characters).";
    }
    return errors;
  }, [data.dob, data.institution, data.name, data.phone, isEmailProvider]);

  // Validation per step
  const canProceed = useMemo(() => {
    if (busy) return false;
    switch (step) {
      case 1:
        return Object.keys(step1Errors).length === 0;
      case 2:
        return !!data.profession;
      case 3:
        return !!data.focus;
      case 4:
        return true;
      case 5:
        return true;
      default:
        return false;
    }
  }, [busy, step, step1Errors, data.profession, data.focus]);

  function nextStep() {
    if (step === 1 && !canProceed) {
      setTouchedStep1(true);
      const firstErr =
        step1Errors.name || step1Errors.dob || step1Errors.phone || step1Errors.institution;
      if (firstErr) toast.error(firstErr);
      return;
    }
    if (step < 5 && canProceed) setStep((s) => s + 1);
  }
  function prevStep() {
    if (step > 1) setStep((s) => s - 1);
  }

  function addInviteFromInput() {
    const emailCheck = validateEmail(emailInput);
    if (!emailInput.trim()) return;
    if (!emailCheck.valid) {
      toast.error("Invalid Email", {
        description: (
          <span className="text-gray-600 font-inter">
            {emailCheck.error}
          </span>
        ),
      });
      return;
    }

    const normalised = emailCheck.normalized;
    if (data.invites.includes(normalised)) {
      setEmailInput("");
      return;
    }
    setData((prev) => ({ ...prev, invites: [...prev.invites, normalised] }));
    setEmailInput("");
    toast("Added to your invite list", {
      description: (
        <span className="text-gray-600 font-inter">
          {normalised} is saved with your profile
        </span>
      ),
    });
  }

  function removeInvite(email: string) {
    setData((prev) => ({
      ...prev,
      invites: prev.invites.filter((e) => e !== email),
    }));
  }

  // copy the link
  async function copyReferral() {
    if (!user?.invite_link) {
      toast.error("Referral link unavailable", {
        description: (
          <span className="text-gray-600 font-inter">
            Sign out and back in, then try again.
          </span>
        ),
      });
      return;
    }

    const link = `${window.location.origin}/invite/${user.invite_link}`;
    setReferralLink(link);

    try {
      await navigator.clipboard.writeText(link);
      toast("Referral link copied", {
        description: (
          <span className="text-gray-600 font-inter">
            Now you can share it with your friends
          </span>
        ),
      });
    } catch {
      toast.error("Your browser blocked automatic copying", {
        description: (
          <span className="text-gray-600 font-inter">
            Select the link below and copy it manually.
          </span>
        ),
      });
    }
  }

  // SHARE the link
  async function shareReferral() {
    if (!user?.invite_link) {
      toast.error("Referral link unavailable");
      return;
    }

    const link = `${window.location.origin}/invite/${user.invite_link}`;
    setReferralLink(link);

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join me on this platform",
          text: "I’m finding it super helpful — join me!",
          url: link,
        });
      } catch {
        // user canceled
      }
    } else {
      await copyReferral();
    }
  }

  async function finish() {
    if (!user) return;

    const phoneCheck = validateMobileNumber(data.phone);
    if (!phoneCheck.valid) {
      setStep(1);
      setTouchedStep1(true);
      toast.error(phoneCheck.error);
      return;
    }

    setLoading(true);
    try {
      const updatePayload: any = {
        userPhone: phoneCheck.normalized,
        dob: data.dob,
        institutionName: data.institution
          ? data.institution.trim().toLowerCase()
          : null,
        mainFocus: data.focus ? data.focus.trim().toLowerCase() : null,
        // calendarConnected: data.calendarConnected,
        current_status: data.profession?.toLocaleLowerCase() || null,
        is_verified: true,
      };

      if (data.referralSource && data.referralSource.trim() !== "") {
        updatePayload.referralSource = data.referralSource.trim();
      }

      if (data.invites.length > 0) {
        updatePayload.invites = data.invites;
      }

      // only update userName if it's filled
      if (data.name && data.name.trim() !== "") {
        updatePayload.userName = data.name.trim();
      }

      // update Supabase record
      const { error } = await supabase
        .from("users")
        .update(updatePayload)
        .eq("id", user.id);

      if (error) {
        console.error("❌ Error updating user:", error.message);
        toast.error("We could not save your onboarding details.", {
          description: (
            <span className="text-gray-600 font-inter">
              Please check your connection and try again.
            </span>
          ),
        });
        return;
      }

      // localStorage.removeItem("isOnboardingDone");
      localStorage.setItem("isOnboardingDone", "true");
      localStorage.removeItem("emailProvider");

      await ensureUserInDB();
      router.push("/home");
    } catch (err) {
      console.error("❌ Unexpected error:", err);
      toast.error("Something went wrong while finishing setup.", {
        description: (
          <span className="text-gray-600 font-inter">Please try again.</span>
        ),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-2xl border-border shadow-sm ">
      <CardHeader className="space-y-3">
        <CardTitle className="text-balance font-inter text-xl">
          Let&apos;s personalize your journey
          <LuActivity className="inline ml-2" />
        </CardTitle>
        <CardDescription className="text-pretty font-raleway text-base font-medium">
          Complete the steps to get tailored guidance for your goals.
        </CardDescription>
        <div className="w-full ">
          <StepIndicator current={step} onStepClick={(s) => setStep(s)} />
        </div>
      </CardHeader>

      <CardContent className="space-y-8">
        {step === 1 && (
          <section className="space-y-6" aria-label="Basic information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Show this block ONLY if provider is email */}
              {isEmailProvider && (
                <div className="space-y-2">
                  <Label
                    htmlFor="name"
                    className="text-base font-raleway font-semibold"
                  >
                    Full name
                  </Label>
                  <Input
                    id="name"
                    placeholder="e.g., John Doe"
                    value={data.name}
                    onChange={(e) => {
                      setTouchedStep1(true);
                      setData({ ...data, name: e.target.value });
                    }}
                    className="font-raleway bg-blue-50"
                  />
                  {touchedStep1 && step1Errors.name && (
                    <p className="text-xs text-red-600 font-inter">{step1Errors.name}</p>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <Label
                  htmlFor="dob"
                  className="text-base font-raleway font-semibold"
                >
                  Date of birth
                </Label>
                <Input
                  id="dob"
                  type="date"
                  value={data.dob}
                  max={new Date().toISOString().split("T")[0]}
                  onChange={(e) => {
                    setTouchedStep1(true);
                    setData({ ...data, dob: e.target.value });
                  }}
                  className="font-raleway bg-blue-50 border-blue-200"
                />
                {touchedStep1 && step1Errors.dob && (
                  <p className="text-xs text-red-600 font-inter">{step1Errors.dob}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="phone"
                  className="text-base font-raleway font-semibold"
                >
                  Mobile number
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  placeholder="+91 98765 43210"
                  value={data.phone}
                  onChange={(e) => {
                    setTouchedStep1(true);
                    setData({ ...data, phone: e.target.value });
                  }}
                  className="font-inter bg-blue-50 border-blue-200"
                />
                {touchedStep1 && step1Errors.phone ? (
                  <p className="text-xs text-red-600 font-inter">{step1Errors.phone}</p>
                ) : (
                  <p className="text-xs text-muted-foreground font-inter">
                    Enter 10-digit mobile number or +country code
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="institution"
                  className="text-base font-raleway font-semibold"
                >
                  Current school/college
                </Label>
                <Input
                  id="institution"
                  placeholder="e.g., Delhi Public School"
                  value={data.institution}
                  onChange={(e) => {
                    setTouchedStep1(true);
                    setData({ ...data, institution: e.target.value });
                  }}
                  className=" bg-blue-50 border-blue-200 font-inter"
                />
                {touchedStep1 && step1Errors.institution && (
                  <p className="text-xs text-red-600 font-inter">{step1Errors.institution}</p>
                )}
              </div>
            </div>
            <p className="text-sm -mt-3 font-inter text-muted-foreground">
              Make sure to write full name of your school Institution/school.
            </p>
          </section>
        )}

        {step === 2 && (
          <section className="space-y-4" aria-label="Current profile">
            <div className="space-y-2 mt-4">
              <Label className="font-raleway font-semibold text-base">
                What best describes you Currently?
              </Label>

              <Select
                value={data.profession}
                onValueChange={(v: Profession) => {
                  setData({ ...data, profession: v, focus: undefined });
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select your current status" />
                </SelectTrigger>

                {/* ✅ MUST be inside Select */}
                <SelectContent>
                  {PROFESSION_OPTIONS.map((p) => {
                    const isRecommended = p === "12th Student";

                    return (
                      <SelectItem
                        key={p}
                        value={p}
                        className={
                          isRecommended
                            ? "bg-primary/10 focus:bg-primary/20"
                            : ""
                        }
                      >
                        <div className="flex items-center justify-between w-full">
                          <span>{p}</span>

                          {isRecommended && (
                            <span className="flex items-center gap-1 text-xs text-primary">
                              <Star className="h-3 w-3 fill-primary ml-3" />
                              Recommended
                            </span>
                          )}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-6" aria-label="Main focus">
            <div className="space-y-2">
              <Label className="font-raleway text-base font-semibold">
                Based on your profile, what’s your main focus right now?
              </Label>
              <p></p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-5">
                {focusOptions.map((opt) => {
                  const selected = data.focus === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setData({ ...data, focus: opt })}
                      className={cn(
                        "text-left rounded-md border p-3 transition-colors cursor-pointer",
                        selected
                          ? "border-blue-600 bg-blue-50"
                          : "border-border hover:bg-blue-50"
                      )}
                      aria-pressed={selected}
                    >
                      <div className="font-medium text-sm font-inter">
                        {opt}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="space-y-4" aria-label="Referral source">
            <div className="rounded-md border p-4">
              <div className="flex gap-3 w-full">
                <div className="space-y-1 w-full">
                  <div className="font-medium font-inter text-center">
                    Where did you find Mentlio?
                  </div>
                  <p className="text-sm text-muted-foreground text-center font-inter">
                    Tell us how you found out about Mentlio
                  </p>
                </div>
              </div>
              <div className="mt-8 flex items-center gap-3">
                <Input
                  type="text"
                  placeholder="Eg: blogs, friend, college..."
                  value={data.referralSource || ""}
                  onChange={(e) =>
                    setData({ ...data, referralSource: e.target.value })
                  }
                  className="w-[70%] mx-auto font-inter"
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Note: This step is optional and can be skipped.
            </p>
          </section>
        )}

        {step === 5 && (
          <section className="space-y-6" aria-label="Invite friends">
            <div className="space-y-2">
              <Label
                htmlFor="inviteEmail"
                className="font-raleway font-semibold text-base"
              >
                Invite by email
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="inviteEmail"
                  type="email"
                  placeholder="friend@example.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="bg-blue-50 border-blue-200 font-inter"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addInviteFromInput();
                    }
                  }}
                />
                <Button
                  onClick={addInviteFromInput}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add
                </Button>
              </div>
              {!!data.invites.length && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {data.invites.map((e) => (
                    <span
                      key={e}
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-sm"
                    >
                      {e}
                      <button
                        type="button"
                        onClick={() => removeInvite(e)}
                        aria-label={`Remove ${e}`}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label className="font-raleway font-semibold text-base">
                Or share a referral link
              </Label>
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <Button
                  variant="outline"
                  onClick={copyReferral}
                  className="font-inter"
                >
                  Copy referral link <Copy className="h-4 w-4 ml-2" />
                </Button>
                <Button
                  onClick={shareReferral}
                  className="bg-blue-600 hover:bg-blue-700 font-inter"
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
              {!!referralLink && (
                <Input
                  readOnly
                  value={referralLink}
                  onFocus={(e) => e.target.select()}
                  aria-label="Your referral link"
                  className="mt-3 bg-blue-50 border-blue-200 font-inter"
                />
              )}
              <p className="text-sm text-muted-foreground font-inter mt-4">
                Friends who join with your link may unlock bonus resources for
                you.
              </p>
            </div>
          </section>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-2 mt-4">
        <div className="text-sm text-muted-foreground">Step {step} of 5</div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={step === 1 || busy}
          >
            <LuChevronLeft className="mr-2" /> Back
          </Button>
          {step < 5 ? (
            <Button
              onClick={nextStep}
              disabled={busy || (step !== 1 && !canProceed)}
              className="bg-blue-600 hover:bg-blue-700 cursor-pointer"
            >
              Continue <LuChevronRight className="ml-2" />
            </Button>
          ) : (
            <Button
              onClick={finish}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 cursor-pointer"
            >
              {loading ? (
                <>
                  <LuLoader className="mr-2 animate-spin" /> Saving..
                </>
              ) : (
                <>
                  Complete Setup <LuActivity className="ml-2" />
                </>
              )}
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
