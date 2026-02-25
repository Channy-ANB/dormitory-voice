import { useState, useRef } from "react";
import { ShieldCheck, Lock, CheckCircle, AlertTriangle, ImagePlus, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getDeviceId } from "@/lib/deviceId";

const RATE_LIMIT = 3;
const MAX_IMAGE_SIZE = 1 * 1024 * 1024; // 1MB

const categories = [
  "ប្តឹងមេ",
  "បាត់របស់",
  "បញ្ហាក្នុងបន្ទប់",
  "បញ្ហាទូទៅ",
];

const SubmissionForm = () => {
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_IMAGE_SIZE) {
      toast({ title: "Image must be under 1 MB", variant: "destructive" });
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast({ title: "Only image files are allowed", variant: "destructive" });
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRateLimited(false);

    if (!content.trim() || !category) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return;
    }
    if (content.trim().length < 10) {
      toast({ title: "Submission must be at least 10 characters", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    const deviceId = getDeviceId();

    // Check rate limit
    let count = 0;
    try {
      const { data, error: countError } = await supabase.rpc(
        "count_recent_submissions",
        { p_device_id: deviceId }
      );

      if (countError) {
        console.error("Rate limit check error:", countError);
        throw countError;
      }
      count = data ?? 0;
    } catch (err) {
      console.error("Full rate limit error details:", err);
      // Skip rate limit check on error to allow submission
      console.warn("Skipping rate limit check due to error - allowing submission");
    }

    if ((count ?? 0) >= RATE_LIMIT) {
      setSubmitting(false);
      setRateLimited(true);
      return;
    }

    // Upload image if provided
    let imageUrl: string | null = null;
    if (imageFile) {
      const fileExt = imageFile.name.split(".").pop();
      const filePath = `${crypto.randomUUID()}.${fileExt}`;
      console.log("Uploading image to:", filePath);
      const { error: uploadError } = await supabase.storage
        .from("submission-images")
        .upload(filePath, imageFile);
      if (uploadError) {
        console.error("Image upload error:", uploadError);
        setSubmitting(false);
        toast({ title: "Image upload failed. Please try again.", variant: "destructive" });
        return;
      }
      const { data: urlData } = supabase.storage
        .from("submission-images")
        .getPublicUrl(filePath);
      imageUrl = urlData.publicUrl;
      console.log("Image uploaded successfully:", imageUrl);
    }

    // Prepare submission data
    const submissionData = {
      content: content.trim(),
      category,
      device_id: deviceId,
      image_url: imageUrl,
    };
    console.log("Inserting submission with data:", submissionData);

    const { error } = await supabase
      .from("submissions")
      .insert(submissionData);

    setSubmitting(false);
    if (error) {
      console.error("Submission insert error - Code:", error.code);
      console.error("Submission insert error - Message:", error.message);
      console.error("Full error object:", JSON.stringify(error, null, 2));
      
      // Show more specific error messages
      let errorMsg = "Failed to submit. Please try again.";
      if (error.code === "23505") {
        errorMsg = "Duplicate submission. Please try again with different content.";
      } else if (error.code === "42P01") {
        errorMsg = "Database table not found. Contact support.";
      } else if (error.message?.includes("permission")) {
        errorMsg = "Permission denied. Check your network connection.";
      }
      
      toast({ title: errorMsg, variant: "destructive" });
      return;
    }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in text-center">
        <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mb-6">
          <CheckCircle className="w-8 h-8 text-success" />
        </div>
        <h2 className="text-2xl font-semibold mb-3">បានផ្ញើររួចរាល់</h2>
        <p className="text-muted-foreground max-w-md">
          សាររបស់អ្នកនិងត្រូវបានបង្ហោះឆាប់ៗនេះនៅពេល​ Admin បាន approved.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Privacy Banner */}
      <div className="glass-card rounded-xl p-4 flex items-start gap-3">
        <div className="mt-0.5">
          <Lock className="w-5 h-5 text-primary" />
        </div>
        <div>
          <p className="text-sm font-medium mb-1">អត្តសញ្ញាណរបស់អ្នកមិនត្រូវបានបង្ហាញឡើយ</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Your submission is completely anonymous. No IP addresses or identifying data are logged visible to the public.
          </p>
        </div>
      </div>

      {/* Category */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground/80">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-lg bg-secondary border border-border px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
        >
          <option value="" disabled>Select a category...</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Content */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground/80">Your Message</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Speak your mind safely here..."
          rows={6}
          maxLength={2000}
          className="w-full rounded-lg bg-secondary border border-border px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none transition-all"
        />
        <p className="text-xs text-muted-foreground text-right">{content.length}/2000</p>
      </div>

      {/* Image Upload */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground/80">ដាក់រូបភាព (optional)</label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageSelect}
          className="hidden"
        />
        {imagePreview ? (
          <div className="relative inline-block">
            <img
              src={imagePreview}
              alt="Preview"
              className="rounded-lg max-h-40 border border-border/30"
            />
            <button
              type="button"
              onClick={removeImage}
              className="absolute -top-2 -right-2 rounded-full bg-destructive text-destructive-foreground p-1"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 rounded-lg border border-dashed border-border px-4 py-3 text-xs text-muted-foreground hover:border-primary/40 hover:text-foreground transition-all"
          >
            <ImagePlus className="w-4 h-4" />
            ជ្រើសរូបភាព (ធំបំផុត 1 MB)
          </button>
        )}
      </div>

      {/* Rate Limit Warning */}
      {rateLimited && (
        <div className="flex items-start gap-3 rounded-lg border border-destructive/50 bg-destructive/10 p-4">
          <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 shrink-0" />
          <p className="text-sm text-destructive">
            <span className="font-semibold">Rate Limit Reached:</span> To prevent spam, devices are limited to {RATE_LIMIT} submissions per 24 hours. Please try again tomorrow.
          </p>
        </div>
      )}

      {/* Submit */}
      <div className="flex justify-center pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="px-8 py-3.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ShieldCheck className="w-4 h-4" />
          {submitting ? "Sending..." : "Submit"}
        </button>
      </div>
    </form>
  );
};

export default SubmissionForm;
