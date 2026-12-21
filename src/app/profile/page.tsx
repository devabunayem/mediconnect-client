"use client";

import { Save, Upload, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export default function ProfilePage() {
  const { user, loading, refreshUser } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [department, setDepartment] = useState("");
  const [clinicAffiliation, setClinicAffiliation] = useState("");
  const [location, setLocation] = useState("");
  const [consultationFee, setConsultationFee] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [licenseDocumentUrl, setLicenseDocumentUrl] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB");
      return;
    }

    setUploadingAvatar(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Could not read image file"));
        reader.readAsDataURL(file);
      });

      const res = await apiFetch<{ url: string }>("/auth/upload-avatar", {
        method: "POST",
        body: JSON.stringify({ image: dataUrl }),
      });
      setProfileImage(res.url);
      toast.success("Avatar uploaded via ImgBB — click Save Changes to apply");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to upload avatar");
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    } else if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setBio(user.bio || "");
      setProfileImage(user.profileImage || "");
      setDepartment(user.department || "");
      setClinicAffiliation(user.clinicAffiliation || "");
      setLocation(user.location || "");
      setConsultationFee(
        user.consultationFee !== undefined ? String(user.consultationFee) : ""
      );
      setExperienceYears(
        user.experienceYears !== undefined ? String(user.experienceYears) : ""
      );
      setQualifications(user.qualifications || "");
      setLicenseNumber(user.licenseNumber || "");
      setLicenseDocumentUrl(user.licenseDocumentUrl || "");
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        name,
        phone: phone || undefined,
        bio: bio || undefined,
        profileImage: profileImage || undefined,
      };
      if (user?.role === "operator") {
        payload.department = department || undefined;
        payload.clinicAffiliation = clinicAffiliation || undefined;
        payload.location = location || undefined;
        if (consultationFee !== "") payload.consultationFee = Number(consultationFee);
        if (experienceYears !== "") payload.experienceYears = Number(experienceYears);
        payload.qualifications = qualifications || undefined;
        payload.licenseNumber = licenseNumber || undefined;
        payload.licenseDocumentUrl = licenseDocumentUrl || undefined;
      }

      await apiFetch("/auth/profile", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      await refreshUser();
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) {
    return (
      <main className="flex flex-1 flex-col bg-[#FFFFFF]">
        <PageBanner eyebrow="ACCOUNT" title="Loading profile..." />
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow={`ROLE · ${user.role.toUpperCase()}`}
        title={user.name}
        mutedTitle="Profile & Credential Settings"
        subtitle={user.email}
      />

      <section className="mx-auto w-full max-w-[860px] flex-1 px-4 pb-24 pt-12 sm:px-6">
        <div className="mc-bento-shell">
          <form onSubmit={handleSubmit} className="mc-bento-card space-y-5 p-7 sm:p-8">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#939390]">
              PERSONAL INFORMATION
            </span>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880-17..."
                  className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                Profile Photo (ImgBB Upload or URL)
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#E6E6E3] bg-[#F7F7F5]">
                    {profileImage ? (
                      <img
                        src={profileImage}
                        alt={name || "Avatar"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-[#61625E]">
                        {(name || user.name || "U").charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarUpload}
                  />
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-full border border-[#E6E6E3] bg-white px-4 py-2 text-xs font-medium text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] disabled:opacity-60"
                  >
                    {uploadingAvatar ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    {uploadingAvatar ? "Uploading..." : "Upload photo"}
                  </button>
                </div>
                <input
                  type="url"
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                  placeholder="https://i.ibb.co/..."
                  className="w-full flex-1 rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <p className="text-[11px] text-[#8A8B85]">
                PNG, JPG, or WebP up to 5 MB. Uploaded directly to ImgBB CDN.
              </p>
            </div>

            <div>
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            {user.role === "operator" && (
              <div className="space-y-4 border-t border-[#EFEFEB] pt-5 dark:border-slate-800">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#939390]">
                  SPECIALIST &amp; LICENSE CREDENTIALS
                </span>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                      Department
                    </label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                      Clinic Affiliation
                    </label>
                    <input
                      type="text"
                      value={clinicAffiliation}
                      onChange={(e) => setClinicAffiliation(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                      Location
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                      Consultation Fee ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={consultationFee}
                      onChange={(e) => setConsultationFee(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                      Experience (Years)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                      License Number
                    </label>
                    <input
                      type="text"
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                    Qualifications
                  </label>
                  <input
                    type="text"
                    value={qualifications}
                    onChange={(e) => setQualifications(e.target.value)}
                    placeholder="MBBS, FCPS (Cardiology)"
                    className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                    License Document URL
                  </label>
                  <input
                    type="url"
                    value={licenseDocumentUrl}
                    onChange={(e) => setLicenseDocumentUrl(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#1256D8] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Changes →"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
