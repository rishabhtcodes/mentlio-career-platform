"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LuEye, LuEyeOff, LuInfo, LuKeyRound, LuLoader } from "react-icons/lu";
import { toast } from "sonner";

export function ChangePasswordCard() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!currentPassword) {
      setError("Please enter your current password.");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }
    if (newPassword === currentPassword) {
      setError("New password must be different from your current password.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "change",
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to update password.");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success(data.message || "Password updated successfully.");
    } catch {
      setError("Network error while updating password.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="font-inter">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="font-sora text-lg flex items-center gap-2">
          <LuKeyRound className="text-blue-600" size={18} />
          Password & Security
        </CardTitle>
        <button
          type="button"
          onClick={() => setShowPasswords((prev) => !prev)}
          className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 cursor-pointer"
        >
          {showPasswords ? <LuEyeOff size={14} /> : <LuEye size={14} />}
          {showPasswords ? "Hide" : "Show"}
        </button>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleReset} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="change-current-pw">Current Password</Label>
              <Input
                id="change-current-pw"
                type={showPasswords ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  if (error) setError("");
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="change-new-pw">New Password</Label>
              <Input
                id="change-new-pw"
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Min. 6 characters"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (error) setError("");
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="change-confirm-pw">Confirm New Password</Label>
              <Input
                id="change-confirm-pw"
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError("");
                }}
              />
            </div>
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

          <Button
            type="submit"
            disabled={saving}
            variant="outline"
            className="cursor-pointer border-blue-200 text-blue-700 hover:bg-blue-50"
          >
            {saving ? (
              <>
                <LuLoader className="animate-spin mr-2" />
                Updating Password...
              </>
            ) : (
              "Reset Password"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
