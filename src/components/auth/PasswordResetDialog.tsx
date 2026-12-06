"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LuEye, LuEyeOff, LuInfo, LuLoader } from "react-icons/lu";
import { toast } from "sonner";
import { validateEmail, validateMobileNumber } from "@/lib/validation/contact";

interface PasswordResetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultEmail?: string;
  role: "user" | "mentor";
  onSuccess?: (resetEmail: string) => void;
}

export function PasswordResetDialog({
  open,
  onOpenChange,
  defaultEmail = "",
  role,
  onSuccess,
}: PasswordResetDialogProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setEmail(defaultEmail);
      setPhone("");
      setNewPassword("");
      setConfirmPassword("");
      setError("");
      setShowNewPassword(false);
    }
  }, [open, defaultEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      setError(emailCheck.error);
      return;
    }

    const phoneCheck = validateMobileNumber(phone, { required: true });
    if (!phoneCheck.valid) {
      setError(phoneCheck.error);
      return;
    }

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "forgot",
          email: emailCheck.normalized,
          phone: phoneCheck.normalized,
          newPassword,
          role,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to reset password.");
        return;
      }

      toast.success(
        data.message || "Password reset successfully! Please sign in."
      );
      onOpenChange(false);
      onSuccess?.(emailCheck.normalized);
    } catch {
      setError("Network error while resetting password. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px] font-inter">
        <DialogHeader>
          <DialogTitle className="font-sora text-lg">Reset Password</DialogTitle>
          <DialogDescription className="text-xs">
            Enter your account email, registered mobile number, and a new password.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="reset-email" className="text-xs text-muted-foreground">
              Registered Email
            </Label>
            <Input
              id="reset-email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reset-phone" className="text-xs text-muted-foreground">
              Registered Mobile Number
            </Label>
            <Input
              id="reset-phone"
              type="tel"
              inputMode="tel"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (error) setError("");
              }}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reset-new-password" className="text-xs text-muted-foreground">
              New Password
            </Label>
            <div className="relative">
              <Input
                id="reset-new-password"
                type={showNewPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (error) setError("");
                }}
                className="pr-10"
              />
              <button
                type="button"
                aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showNewPassword ? <LuEyeOff size={16} /> : <LuEye size={16} />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reset-confirm-password" className="text-xs text-muted-foreground">
              Confirm New Password
            </Label>
            <Input
              id="reset-confirm-password"
              type={showNewPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (error) setError("");
              }}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 flex items-start gap-2"
            >
              <LuInfo className="shrink-0 mt-0.5" size={14} />
              <span>{error}</span>
            </div>
          )}

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-black text-white hover:bg-neutral-800 cursor-pointer"
            >
              {submitting ? (
                <>
                  <LuLoader className="animate-spin mr-2" />
                  Resetting...
                </>
              ) : (
                "Reset Password"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
