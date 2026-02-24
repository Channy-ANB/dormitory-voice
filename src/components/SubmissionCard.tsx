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
}

const SubmissionCard = ({ id, content, category, createdAt, imageUrl }: SubmissionCardProps) => {
  return (
    <div className="glass-card glass-card-hover rounded-xl p-5 animate-slide-up">
      <div className="flex items-center justify-between mb-3">
        <CategoryBadge category={category} />
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Shield className="w-3 h-3" />
          <span>Posted {formatDistanceToNow(new Date(createdAt), { addSuffix: true })}</span>
        </div>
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
      <ReplySection submissionId={id} />
    </div>
  );
};

export default SubmissionCard;
