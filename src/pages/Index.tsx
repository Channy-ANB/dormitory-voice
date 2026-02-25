import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Shield, MessageSquarePlus, User } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import SubmissionCard from "@/components/SubmissionCard";
import FilterTabs from "@/components/FilterTabs";

const Index = () => {
  const [filter, setFilter] = useState("all");

  const { data: submissions, isLoading } = useQuery({
    queryKey: ["submissions", filter],
    queryFn: async () => {
      let query = supabase
        .from("submissions")
        .select("*")
        .eq("is_approved", true)
        .order("created_at", { ascending: false });

      if (filter !== "all") {
        query = query.eq("category", filter);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
        {/* Header with Profile Link */}
        <header className="text-center mb-10 animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <div className="flex-1" />
            <Link
              to="/profile"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
              title="View your profile and submissions"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Profile</span>
            </Link>
          </div>
          <div className="flex items-center justify-center gap-2 mb-4">
            <Shield className="w-7 h-7 text-primary" />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">សម្លេងយុវជន</h1>
          </div>
          <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
            និយាយគ្រប់យ៉ាងតាមអំពើចិត្តដោយសេរីនិងមិនបង្ហាញអត្តសញ្ញាណ. រិះគុណដើម្បីស្ថាបនា,សំណូមពរ,កែតំរូវ,សារភាពប្រាប់Crush 🤭...
          </p>
        </header>

        {/* CTA */}
        <div className="mb-8 animate-slide-up">
          <Link
            to="/submit"
            className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-medium text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-all"
          >
            <MessageSquarePlus className="w-4 h-4" />
            ចុច Confess
          </Link>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <FilterTabs active={filter} onChange={setFilter} />
        </div>

        {/* Feed */}
        <div className="space-y-4">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="glass-card rounded-xl p-5 animate-pulse">
                <div className="h-4 bg-muted rounded w-24 mb-3" />
                <div className="h-3 bg-muted rounded w-full mb-2" />
                <div className="h-3 bg-muted rounded w-3/4" />
              </div>
            ))
          ) : submissions && submissions.length > 0 ? (
            submissions.map((s: any) => (
              <SubmissionCard
                key={s.id}
                id={s.id}
                content={s.content}
                category={s.category}
                createdAt={s.created_at}
                imageUrl={s.image_url}
                status={s.status}
              />
            ))
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-sm">No submissions yet. Be the first to speak up.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Index;
