import { Shield } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import CategoryBadge from "./CategoryBadge";
import ReplySection from "./ReplySection";

interface SubmissionCardProps {
  id: string;
  content: string;
  category: string;
  createdAt: string;
  imageUrl?: string | null;
  status?: "new" | "solved" | "can_not_solve";
}

const statusStyles: Record<string, { label: string; color: string }> = {
  new: { label: "ថ្មី", color: "bg-blue-500/20 text-blue-700 border-blue-200" },
  solved: { label: "ដោះស្រាយរួច", color: "bg-green-500/20 text-green-700 border-green-200" },
  can_not_solve: { label: "មិនអាចដោះស្រាយបាន", color: "bg-red-500/20 text-red-700 border-red-200" },
};

const SubmissionCard = ({ id, content, category, createdAt, imageUrl, status = "new" }: SubmissionCardProps) => {
  const statusInfo = statusStyles[status];

  return (
    <div className="glass-card glass-card-hover rounded-xl p-5 animate-slide-up">
      <div className="flex items-center justify-between mb-3">
        <CategoryBadge category={category} />
        {statusInfo && (
          <span className={`text-xs font-medium px-2.5 py-1 rounded-sm border ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
        )}
      </div>
      {imageUrl && (
        <img
          src={imageUrl}
          alt="Submission attachment"
          className="rounded-lg mb-3 max-h-64 w-full object-cover border border-border/30"
          loading="lazy"
        />
      )}
      <p className="text-sm leading-relaxed text-foreground/85">{content}</p>
      <ReplySection submissionId={id} createdAt={createdAt} />
    </div>
  );
};

export default SubmissionCard;
