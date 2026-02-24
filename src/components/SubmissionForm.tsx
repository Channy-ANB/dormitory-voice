import { useState } from "react";
import { ShieldCheck, Lock, CheckCircle, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getDeviceId } from "@/lib/deviceId";

const RATE_LIMIT = 3;

const categories = [
  "Leadership Complaint",
  "Theft Report",
  "Roommate Issue",
  "General Confession",
];

const SubmissionForm = () => {
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [rateLimited, setRateLimited] = useState(false);
  const { toast } = useToast();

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
    const { data: count, error: countError } = await supabase.rpc(
      "count_recent_submissions",
      { p_device_id: deviceId }
    );

    if (countError) {
      setSubmitting(false);
      toast({ title: "Something went wrong. Please try again.", variant: "destructive" });
      return;
    }

    if ((count ?? 0) >= RATE_LIMIT) {
      setSubmitting(false);
      setRateLimited(true);
      return;
    }

    const { error } = await supabase
      .from("submissions")
      .insert({ content: content.trim(), category, device_id: deviceId });

    setSubmitting(false);
    if (error) {
      toast({ title: "Something went wrong. Please try again.", variant: "destructive" });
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
        <h2 className="text-2xl font-semibold mb-3">Message Received</h2>
        <p className="text-muted-foreground max-w-md">
          It will be reviewed shortly so your voice can be heard.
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
          <p className="text-sm font-medium mb-1">Your Privacy is Protected</p>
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
      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ShieldCheck className="w-4 h-4" />
        {submitting ? "Sending..." : "Send Anonymously"}
      </button>
    </form>
  );
};

export default SubmissionForm;
