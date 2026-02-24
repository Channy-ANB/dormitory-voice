import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MessageCircle, Send } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { getDeviceId } from "@/lib/deviceId";
import { useToast } from "@/hooks/use-toast";

interface ReplySectionProps {
  submissionId: string;
}

const ReplySection = ({ submissionId }: ReplySectionProps) => {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: replies, isLoading } = useQuery({
    queryKey: ["replies", submissionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("replies")
        .select("*")
        .eq("submission_id", submissionId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: open,
  });

  const mutation = useMutation({
    mutationFn: async (text: string) => {
      const { error } = await supabase.from("replies").insert({
        submission_id: submissionId,
        content: text.trim(),
        device_id: getDeviceId(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setContent("");
      queryClient.invalidateQueries({ queryKey: ["replies", submissionId] });
    },
    onError: () => {
      toast({ title: "Failed to post reply", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || content.trim().length < 2) return;
    mutation.mutate(content);
  };

  return (
    <div className="mt-3 pt-3 border-t border-border/50">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <MessageCircle className="w-3.5 h-3.5" />
        {open ? "Hide Replies" : "Replies"}
      </button>

      {open && (
        <div className="mt-3 space-y-3 animate-fade-in">
          {isLoading ? (
            <div className="h-6 bg-muted rounded w-32 animate-pulse" />
          ) : replies && replies.length > 0 ? (
            <div className="space-y-2">
              {replies.map((r) => (
                <div
                  key={r.id}
                  className="rounded-lg bg-secondary/60 border border-border/30 px-3 py-2"
                >
                  <p className="text-xs text-foreground/80 leading-relaxed">
                    {r.content}
                  </p>
                  <span className="text-[10px] text-muted-foreground mt-1 block">
                    {formatDistanceToNow(new Date(r.created_at), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">No replies yet.</p>
          )}

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write a reply..."
              maxLength={500}
              className="flex-1 rounded-lg bg-secondary border border-border px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/40"
            />
            <button
              type="submit"
              disabled={mutation.isPending || !content.trim()}
              className="rounded-lg bg-primary/80 text-primary-foreground p-2 hover:bg-primary transition-colors disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ReplySection;
