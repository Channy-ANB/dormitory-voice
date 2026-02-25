import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { User, MessageSquare, LogOut, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getDeviceId } from "@/lib/deviceId";
import { useToast } from "@/hooks/use-toast";
import CategoryBadge from "@/components/CategoryBadge";

const PREDEFINED_AVATARS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Zoe",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Max",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Luna",
];

const Profile = () => {
  const deviceId = getDeviceId();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [selectedPredefined, setSelectedPredefined] = useState<string | null>(null);

  // Fetch user profile
  const { data: profile } = useQuery({
    queryKey: ["profile", deviceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("device_id", deviceId)
        .single();

      // If profile doesn't exist, create one
      if (error?.code === "PGRST116") {
        const { data: newProfile } = await supabase
          .from("user_profiles")
          .insert({ device_id: deviceId, username: "Anonymous" })
          .select()
          .single();
        return newProfile;
      }
      if (error) throw error;
      return data;
    },
  });

  // Fetch user's submissions
  const { data: mySubmissions = [] } = useQuery({
    queryKey: ["mySubmissions", deviceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("submissions")
        .select("*")
        .eq("device_id", deviceId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Fetch reply counts for submissions
  const { data: replyCounts = {} } = useQuery({
    queryKey: ["submissionReplyCounts", deviceId],
    queryFn: async () => {
      const counts: { [key: string]: number } = {};
      for (const submission of mySubmissions) {
        const { count, error } = await supabase
          .from("replies")
          .select("*", { count: "exact", head: true })
          .eq("submission_id", submission.id);
        if (!error) counts[submission.id] = count || 0;
      }
      return counts;
    },
    enabled: mySubmissions.length > 0,
  });

  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1 * 1024 * 1024) {
      toast({ title: "Image must be under 1 MB", variant: "destructive" });
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast({ title: "Only image files are allowed", variant: "destructive" });
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const updateProfileMutation = useMutation({
    mutationFn: async () => {
      let avatarUrl = profile?.avatar_url;

      // Use predefined avatar if selected
      if (selectedPredefined) {
        avatarUrl = selectedPredefined;
      }
      // Upload avatar if file provided
      else if (avatarFile) {
        const fileExt = avatarFile.name.split(".").pop();
        const filePath = `${deviceId}-avatar.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from("submission-images")
          .upload(filePath, avatarFile, { upsert: true });
        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("submission-images")
          .getPublicUrl(filePath);
        avatarUrl = urlData.publicUrl;
      }

      // Update profile
      const { error } = await supabase
        .from("user_profiles")
        .update({
          username: username.trim() || "Anonymous",
          avatar_url: avatarUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("device_id", deviceId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", deviceId] });
      toast({ title: "Profile updated successfully!" });
      setIsEditing(false);
      setAvatarFile(null);
      setAvatarPreview(null);
      setSelectedPredefined(null);
    },
    onError: () => {
      toast({ title: "Failed to update profile", variant: "destructive" });
    },
  });

  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <LogOut className="w-4 h-4" />
            ត្រឡប់ទៅទំព័រដើម
          </Link>
        </div>

        {/* Profile Section */}
        <div className="glass-card rounded-xl p-6 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                {profile.avatar_url || avatarPreview ? (
                  <img
                    src={avatarPreview || profile.avatar_url}
                    alt={profile.username}
                    className="w-16 h-16 rounded-full object-cover border-2 border-primary/20"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center">
                    <User className="w-8 h-8 text-primary" />
                  </div>
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold mb-1">{profile.username}</h1>
                <p className="text-sm text-muted-foreground">
                  {mySubmissions.length} submission{mySubmissions.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>

            {!isEditing && (
              <button
                onClick={() => {
                  setIsEditing(true);
                  setUsername(profile.username);
                }}
                className="px-4 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-all text-sm font-medium"
              >
                Edit Profile
              </button>
            )}
          </div>

          {/* Edit Mode */}
          {isEditing && (
            <div className="space-y-4 pt-6 border-t border-border">
              <div>
                <label className="text-sm font-medium text-foreground/80">UserName</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  maxLength={30}
                  className="w-full mt-2 rounded-lg bg-secondary border border-border px-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                  placeholder="Your display name"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground/80 mb-3 block">Avatar</label>
                
                {/* Predefined Avatars */}
                <div className="mb-4">
                  <p className="text-xs text-muted-foreground mb-2">Choose from presets:</p>
                  <div className="grid grid-cols-5 gap-3">
                    {PREDEFINED_AVATARS.map((avatar, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedPredefined(avatar);
                          setAvatarFile(null);
                          setAvatarPreview(null);
                        }}
                        className={`w-16 h-16 rounded-lg border-2 overflow-hidden transition-all ${
                          selectedPredefined === avatar
                            ? "border-primary ring-2 ring-primary/40"
                            : "border-border hover:border-primary/40"
                        }`}
                      >
                        <img
                          src={avatar}
                          alt={`Avatar ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* File Upload */}
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Or upload custom:</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarSelect}
                    className="hidden"
                  />
                  {avatarPreview ? (
                    <div className="mt-2 mb-2">
                      <img
                        src={avatarPreview}
                        alt="Preview"
                        className="w-20 h-20 rounded-lg object-cover border border-border"
                      />
                    </div>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full flex items-center gap-2 rounded-lg border border-dashed border-border px-4 py-3 text-xs text-muted-foreground hover:border-primary/40 hover:text-foreground transition-all"
                  >
                    <Upload className="w-4 h-4" />
                    Upload Avatar (max 1 MB)
                  </button>
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  onClick={() => {
                    updateProfileMutation.mutate();
                  }}
                  disabled={updateProfileMutation.isPending}
                  className="flex-1 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all text-sm font-medium disabled:opacity-50"
                >
                  {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setAvatarFile(null);
                    setAvatarPreview(null);
                    setSelectedPredefined(null);
                  }}
                  className="flex-1 px-4 py-2 rounded-lg border border-border hover:bg-secondary transition-all text-sm font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Submissions Section */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Your Submissions</h2>

          {mySubmissions.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground">You haven't made any submissions yet.</p>
              <Link
                to="/submit"
                className="inline-block mt-4 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all"
              >
                Make Your First Submission
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {mySubmissions.map((submission: any) => (
                <div
                  key={submission.id}
                  className="glass-card rounded-xl p-4 hover:bg-secondary/40 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <CategoryBadge category={submission.category} />
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full ${
                        submission.is_approved
                          ? "bg-success/20 text-success"
                          : "bg-warning/20 text-warning"
                      }`}
                    >
                      {submission.is_approved ? "Published" : "Pending Review"}
                    </span>
                  </div>

                  {submission.image_url && (
                    <img
                      src={submission.image_url}
                      alt="Submission"
                      className="rounded-lg mb-2 max-h-32 w-full object-cover border border-border/30"
                    />
                  )}

                  <p className="text-sm text-foreground/85 mb-3">{submission.content}</p>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>
                      {new Date(submission.created_at).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {replyCounts[submission.id] || 0} reply
                      {(replyCounts[submission.id] || 0) !== 1 ? "ies" : ""}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
