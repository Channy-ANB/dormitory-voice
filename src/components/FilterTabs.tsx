import { cn } from "@/lib/utils";

const filters = [
  { label: "All", value: "all" },
  { label: "ប្តឹងមេ", value: "ប្តឹងមេ" },
  { label: "បាត់របស់", value: "បាត់របស់" },
  { label: "បញ្ហាក្នុងបន្ទប់", value: "បញ្ហាក្នុងបន្ទប់" },
  { label: "បញ្ហាទូទៅ", value: "បញ្ហាទូទៅ" },
];

interface FilterTabsProps {
  active: string;
  onChange: (value: string) => void;
}

const FilterTabs = ({ active, onChange }: FilterTabsProps) => {
  return (
    <div className="flex flex-wrap gap-2">
      {filters.map((f) => (
        <button
          key={f.value}
          onClick={() => onChange(f.value)}
          className={cn(
            "text-sm px-4 py-2 rounded-full border transition-all duration-200",
            active === f.value
              ? "bg-primary/20 border-primary/40 text-primary-foreground"
              : "bg-secondary/50 border-border text-muted-foreground hover:text-foreground hover:border-primary/20"
          )}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
};

export default FilterTabs;
