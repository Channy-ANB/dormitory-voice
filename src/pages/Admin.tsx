import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, X, Shield, LogOut } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

// ── Reusable auto-width status select ────────────────────────────────────────
const STATUS_LABELS: Record<string, string> = {
  new: "ថ្មី",
  solved: "ដោះស្រាយរួច",
  can_not_solve: "មិនអាចដោះស្រាយបាន",
};

function StatusSelect({
  value,
  onChange,
}: {
  value: "new" | "solved" | "can_not_solve";
  onChange: (val: "new" | "solved" | "can_not_solve") => void;
}) {
  const mirrorRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState("auto");

  useEffect(() => {
    if (mirrorRef.current) {
      // +36 accounts for horizontal padding + native dropdown arrow
      setWidth(`${mirrorRef.current.offsetWidth + 36}px`);
    }
  }, [value]);

  const colorClass =
    value === "solved"
      ? "bg-green-500/20 text-green-700 border-green-200"
      : value === "can_not_solve"
      ? "bg-red-500/20 text-red-700 border-red-200"
      : "bg-blue-500/20 text-blue-700 border-blue-200";

  return (
    <>
      {/* Hidden mirror span — measures the selected label's pixel width */}
      <span
        ref={mirrorRef}
        aria-hidden="true"
        className="absolute invisible whitespace-nowrap text-xs px-3 py-1.5 pointer-events-none"
      >
        {STATUS_LABELS[value]}
      </span>

      <select
        value={value}
        style={{ width }}
        onChange={(e) => onChange(e.target.value as "new" | "solved" | "can_not_solve")}
        className={`px-3 py-1.5 rounded-sm text-xs border focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all duration-150 ${colorClass}`}
      >
        <option value="new">ថ្មី</option>
        <option value="solved">ដោះស្រាយរួច</option>
        <option value="can_not_solve">មិនអាចដោះស្រាយបាន</option>
      </select>
    </>
  );
}
// ─────────────────────────────────────────────────────────────────────────────

const Admin = () => {
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem("adminAuth") === "true";
  });
  const [activeTab, setActiveTab] = useState<"pending" | "approved">("pending");
  const [adminPassword] = useState(import.meta.env.VITE_ADMIN_PASSWORD || "admin123");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === adminPassword) {
      setIsAuthenticated(true);
      localStorage.setItem("adminAuth", "true");
      toast({ title: "Logged in successfully" });
    } else {
      toast({ title: "Invalid password", variant: "destructive" });
    }
    setPassword("");
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("adminAuth");
  };

  const { data: pendingSubmissions, isLoading } = useQuery({
    queryKey: ["pendingSubmissions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("submissions")
        .select("*")
        .eq("is_approved", false)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated,
  });

  const { data: approvedSubmissions, isLoading: isLoadingApproved } = useQuery({
    queryKey: ["approvedSubmissions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("submissions")
        .select("*")
        .eq("is_approved", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: isAuthenticated,
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("submissions")
        .update({ is_approved: true })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pendingSubmissions"] });
      toast({ title: "Submission approved" });
    },
    onError: () => {
      toast({ title: "Failed to approve", variant: "destructive" });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("submissions").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pendingSubmissions"] });
      toast({ title: "Submission rejected" });
    },
    onError: () => {
      toast({ title: "Failed to reject", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "new" | "solved" | "can_not_solve" }) => {
      const { error } = await supabase
        .from("submissions")
        .update({ status })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pendingSubmissions"] });
      queryClient.invalidateQueries({ queryKey: ["approvedSubmissions"] });
      toast({ title: "Status updated" });
    },
    onError: () => {
      toast({ title: "Failed to update status", variant: "destructive" });
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Shield className="w-7 h-7 text-primary" />
              <h1 className="text-2xl font-bold">Admin Page</h1>
            </div>
            <p className="text-sm text-muted-foreground">Dormitory Voice Moderation</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground/80">Admin Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full mt-2 rounded-lg bg-secondary border border-border px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                placeholder="Enter admin password"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-all"
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/" className="text-sm text-primary hover:underline">
               Back to Main Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-secondary transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="rounded-lg bg-secondary/50 border border-border p-4">
            <p className="text-sm text-muted-foreground">Pending Review</p>
            <p className="text-2xl font-bold mt-1">{pendingSubmissions?.length || 0}</p>
          </div>
          <div className="rounded-lg bg-secondary/50 border border-border p-4">
            <p className="text-sm text-muted-foreground">Approved</p>
            <p className="text-2xl font-bold mt-1">{approvedSubmissions?.length || 0}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-border">
          <button
            onClick={() => setActiveTab("pending")}
            className={`px-4 py-3 font-medium text-sm transition-all border-b-2 ${
              activeTab === "pending"
                ? "text-primary border-primary"
                : "text-muted-foreground border-transparent hover:text-foreground"
            }`}
          >
            Pending Review ({pendingSubmissions?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab("approved")}
            className={`px-4 py-3 font-medium text-sm transition-all border-b-2 ${
              activeTab === "approved"
                ? "text-primary border-primary"
                : "text-muted-foreground border-transparent hover:text-foreground"
            }`}
          >
            Approved ({approvedSubmissions?.length || 0})
          </button>
        </div>

        {/* Submissions */}
        <div className="space-y-4">
          {activeTab === "pending" ? (
            <>
              {isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="rounded-lg bg-secondary/50 p-4 animate-pulse">
                      <div className="h-4 bg-muted rounded w-24 mb-3" />
                      <div className="h-3 bg-muted rounded w-full mb-2" />
                      <div className="h-3 bg-muted rounded w-3/4" />
                    </div>
                  ))}
                </div>
              ) : !pendingSubmissions || pendingSubmissions.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No pending submissions</p>
                </div>
              ) : (
                pendingSubmissions.map((submission: any) => (
                  <div key={submission.id} className="rounded-lg border border-border bg-secondary/30 p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-primary/20 text-primary">
                            {submission.category}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(submission.created_at).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm text-foreground leading-relaxed">{submission.content}</p>
                        {submission.image_url && (
                          <img
                            src={submission.image_url}
                            alt="Submission"
                            className="mt-3 rounded-lg max-h-48 object-cover"
                          />
                        )}
                      </div>
                    </div>

                    {/* ── PART 1: Pending tab status select ── */}
                    <div className="flex items-center gap-2 pt-3 border-t border-border/50">
                      <StatusSelect
                        value={(submission.status || "new") as "new" | "solved" | "can_not_solve"}
                        onChange={(status) => statusMutation.mutate({ id: submission.id, status })}
                      />

                      <button
                        onClick={() => approveMutation.mutate(submission.id)}
                        disabled={approveMutation.isPending}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success/20 text-success hover:bg-success/30 transition-all text-sm font-medium disabled:opacity-50"
                      >
                        <Check className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => rejectMutation.mutate(submission.id)}
                        disabled={rejectMutation.isPending}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-destructive/20 text-destructive hover:bg-destructive/30 transition-all text-sm font-medium disabled:opacity-50"
                      >
                        <X className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </>
          ) : (
            <>
              {isLoadingApproved ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="rounded-lg bg-secondary/50 p-4 animate-pulse">
                      <div className="h-4 bg-muted rounded w-24 mb-3" />
                      <div className="h-3 bg-muted rounded w-full mb-2" />
                      <div className="h-3 bg-muted rounded w-3/4" />
                    </div>
                  ))}
                </div>
              ) : !approvedSubmissions || approvedSubmissions.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No approved submissions</p>
                </div>
              ) : (
                approvedSubmissions.map((submission: any) => (
                  <div key={submission.id} className="rounded-lg border border-border bg-secondary/30 p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-primary/20 text-primary">
                            {submission.category}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(submission.created_at).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm text-foreground leading-relaxed">{submission.content}</p>
                        {submission.image_url && (
                          <img
                            src={submission.image_url}
                            alt="Submission"
                            className="mt-3 rounded-lg max-h-48 object-cover"
                          />
                        )}
                      </div>
                    </div>

                    {/* ── PART 2: Approved tab status select ── */}
                    <div className="flex items-center gap-2 pt-3 border-t border-border/50">
                      <StatusSelect
                        value={(submission.status || "new") as "new" | "solved" | "can_not_solve"}
                        onChange={(status) => statusMutation.mutate({ id: submission.id, status })}
                      />
                    </div>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin;