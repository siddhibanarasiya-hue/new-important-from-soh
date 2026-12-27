import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function BackButton({ fallback = "/", label = "Back" }) {
  const navigate = useNavigate();
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate(fallback));
  return (
    <button data-testid="page-back-btn" onClick={goBack}
      className="group inline-flex items-center gap-2 rounded-full border border-[#E2DDD6] bg-white px-4 py-2 text-sm font-semibold text-[#172536] transition-colors hover:border-[#172536]">
      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />{label}
    </button>
  );
}
