/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import { useUserData } from "@/context/UserDataProvider";
import { uploadToImageKit } from "@/lib/media/imagekit-upload";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { validateMobileNumber } from "@/lib/validation/contact";
import { ChangePasswordCard } from "@/components/auth/ChangePasswordCard";

export default function MentorProfilePage() {
  const { mentor, ensureUserInDB } = useUserData();
  const supabase = createClient();
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(mentor?.avatar || null);
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    current_position: "",
    linkedin: "",
    bio: "",
  });

  useEffect(() => {
    if (!mentor) return;
    setAvatarUrl(mentor.avatar || null);
    setForm({
      full_name: mentor.full_name || "",
      phone: mentor.phone || "",
      current_position: mentor.current_position || "",
      linkedin: mentor.linkedin || "",
      bio: mentor.bio || "",
    });
  }, [mentor]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!mentor?.id) {
      toast.error("Mentor profile is still loading. Try again in a moment.");
      return;
    }

    setUploading(true);
    try {
      const publicUrl = await uploadToImageKit(file, "/avatars");

      setAvatarUrl(publicUrl);

      const { error: dbError } = await supabase
        .from("mentors")
        .update({ avatar: publicUrl })
        .eq("id", mentor.id);

      if (dbError) throw dbError;

      await ensureUserInDB();
      toast.success("Avatar updated successfully!");
    } catch (err: any) {
      console.error("Avatar upload error:", err);
      toast.error(err?.message || "Avatar upload failed.");
      e.target.value = "";
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mentor?.id) return;
    if (form.full_name.trim().length < 2) {
      toast.error("Please enter your full name (at least 2 characters).");
      return;
    }
    const phoneCheck = validateMobileNumber(form.phone, { required: false });
    if (!phoneCheck.valid) {
      toast.error(phoneCheck.error);
      return;
    }
    const linkedinTrimmed = form.linkedin.trim();
    if (
      linkedinTrimmed &&
      !/^https?:\/\/(www\.)?linkedin\.com\/.+/i.test(linkedinTrimmed)
    ) {
      toast.error("Please enter a valid LinkedIn profile URL (https://linkedin.com/in/...).");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from("mentors")
        .update({
          full_name: form.full_name.trim(),
          phone: phoneCheck.normalized || null,
          current_position: form.current_position.trim().toLowerCase(),
          linkedin: linkedinTrimmed || null,
          bio: form.bio.trim() || null,
        })
        .eq("id", mentor.id);

      if (error) throw error;
      await ensureUserInDB();
      toast.success("Mentor profile updated!");
    } catch (err: any) {
      toast.error(err?.message || "Failed to update mentor profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-sora font-semibold">Mentor Profile</h1>

      <Card>
        <CardContent className="pt-6 flex flex-col sm:flex-row items-center gap-6">
          <Image
            src={avatarUrl || "/user.png"}
            alt="Avatar"
            width={100}
            height={100}
            className="w-28 h-28 rounded-full object-cover border"
          />
          <div className="space-y-2 text-center sm:text-left">
            <p className="font-inter font-medium text-lg">{mentor?.full_name || "Mentor"}</p>
            <p className="font-inter text-sm text-muted-foreground">{mentor?.email || ""}</p>
            <label
              htmlFor="mentor-avatar-upload"
              className="inline-block cursor-pointer px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-inter rounded"
            >
              {uploading ? "Uploading..." : "Upload Avatar"}
              <input
                id="mentor-avatar-upload"
                type="file"
                hidden
                accept="image/*"
                onChange={handleUpload}
              />
            </label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-sora text-lg">Personal & Professional Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="space-y-4 font-inter">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="mentor-prof-name">Full Name</Label>
                <Input
                  id="mentor-prof-name"
                  value={form.full_name}
                  onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mentor-prof-email">Email</Label>
                <Input id="mentor-prof-email" value={mentor?.email || ""} readOnly className="bg-muted" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mentor-prof-phone">Mobile Number</Label>
                <Input
                  id="mentor-prof-phone"
                  type="tel"
                  inputMode="tel"
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mentor-prof-role">Current Occupation</Label>
                <Input
                  id="mentor-prof-role"
                  placeholder="e.g., Software Engineer"
                  value={form.current_position}
                  onChange={(e) => setForm((f) => ({ ...f, current_position: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mentor-prof-linkedin">LinkedIn Profile (optional)</Label>
              <Input
                id="mentor-prof-linkedin"
                type="url"
                placeholder="https://www.linkedin.com/in/username"
                value={form.linkedin}
                onChange={(e) => setForm((f) => ({ ...f, linkedin: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mentor-prof-bio">Bio</Label>
              <Textarea
                id="mentor-prof-bio"
                rows={4}
                placeholder="Tell students about your background and areas you mentor."
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
              />
            </div>
            <Button type="submit" disabled={saving} className="cursor-pointer bg-blue-600 hover:bg-blue-700">
              {saving ? "Saving..." : "Save Profile"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <ChangePasswordCard />
    </div>
  );
}
