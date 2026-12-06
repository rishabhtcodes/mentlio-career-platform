// components/resume/EditorSidebar/BioForm.tsx
// ==============BIO FORM BINDING TO ZUSTAND================
"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useResumeStore } from "@/lib/store/useResumeStore";
import { validateEmail, validateMobileNumber } from "@/lib/validation/contact";

export default function BioForm() {
  const bio = useResumeStore((s) => s.resume.bio);
  const setBio = useResumeStore((s) => s.setBio);

  const emailCheck = bio.email.trim() ? validateEmail(bio.email) : null;
  const phoneCheck = bio.phone.trim()
    ? validateMobileNumber(bio.phone)
    : null;

  return (
    <div className="space-y-4 font-inter text-sm">
      <div>
        <Label>Name</Label>
        <Input value={bio.name} onChange={(e) => setBio({ name: e.target.value })} />
      </div>
      <div>
        <Label>Email</Label>
        <Input
          type="email"
          value={bio.email}
          onChange={(e) => setBio({ email: e.target.value })}
          placeholder="you@example.com"
        />
        {emailCheck && !emailCheck.valid && (
          <p className="text-xs text-red-600 mt-1">{emailCheck.error}</p>
        )}
      </div>
      <div>
        <Label>Phone</Label>
        <Input
          type="tel"
          value={bio.phone}
          onChange={(e) => setBio({ phone: e.target.value })}
          placeholder="+91 98765 43210"
        />
        {phoneCheck && !phoneCheck.valid && (
          <p className="text-xs text-red-600 mt-1">{phoneCheck.error}</p>
        )}
      </div>
      <div>
        <Label>LinkedIn</Label>
        <Input value={bio.linkedin} onChange={(e) => setBio({ linkedin: e.target.value })} />
      </div>
      <div>
        <Label>GitHub (optional)</Label>
        <Input value={bio.github ?? ""} onChange={(e) => setBio({ github: e.target.value || undefined })} />
      </div>
      <div>
        <Label>Website (optional)</Label>
        <Input value={bio.website ?? ""} onChange={(e) => setBio({ website: e.target.value || undefined })} />
      </div>
    </div>
  );
}
