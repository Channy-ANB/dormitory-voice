import { ArrowLeft, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import SubmissionForm from "@/components/SubmissionForm";

const Submit = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-lg mx-auto px-4 py-8 sm:py-12">
        {/* Back link */}
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          ត្រឡប់ទៅទំព័រដើម
        </Link>

        {/* Header */}
        <header className="mb-8 animate-fade-in">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-6 h-6 text-primary" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">សរសេរតាមអំពើចិត្ត</h1>
          </div>
          <p className="text-sm text-muted-foreground text-red-500">
            ការប្រើប្រាស់ពាក្យអសុរស​មិនត្រូវបានអនុញ្ញាតឡើយ.
          </p>
        </header>

        <div className="animate-slide-up">
          <SubmissionForm />
        </div>
      </div>
    </div>
  );
};

export default Submit;
