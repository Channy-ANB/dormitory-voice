import { Shield } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import CategoryBadge from "./CategoryBadge";

interface SubmissionCardProps {
  content: string;
  category: string;
  createdAt: string;
}

const SubmissionCard = ({ content, category, createdAt }: SubmissionCardProps) => {
  return (
    <div className="glass-card glass-card-hover rounded-xl p-5 animate-slide-up">
      <div className="flex items-center justify-between mb-3">
        <CategoryBadge category={category} />
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Shield className="w-3 h-3" />
          <span>Posted {formatDistanceToNow(new Date(createdAt), { addSuffix: true })}</span>
        </div>
      </div>
      <p className="text-sm leading-relaxed text-foreground/85">{content}</p>
    </div>
  );
};

export default SubmissionCard;
