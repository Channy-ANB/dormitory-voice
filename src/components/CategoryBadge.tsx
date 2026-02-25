import { cn } from "@/lib/utils";

const categoryStyles: Record<string, string> = {
  "ប្តឹងមេ": "bg-badge-complaint/20 text-badge-complaint border-badge-complaint/30",
  "បាត់របស់": "bg-badge-theft/20 text-badge-theft border-badge-theft/30",
  "បញ្ហាក្នុងបន្ទប់": "bg-badge-roommate/20 text-badge-roommate border-badge-roommate/30",
  "បញ្ហាទូទៅ": "bg-badge-confession/20 text-badge-confession border-badge-confession/30",
};

const CategoryBadge = ({ category }: { category: string }) => {
  const style = categoryStyles[category] || "bg-muted text-muted-foreground border-border";

  return (
    <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full border", style)}>
      {category}
    </span>
  );
};

export default CategoryBadge;
