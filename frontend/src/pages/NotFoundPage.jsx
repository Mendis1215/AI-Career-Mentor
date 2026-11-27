import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">404</p>
      <h1 className="text-3xl font-bold text-slate-900 mt-2">Page not found</h1>
      <p className="text-sm text-[#64748B] mt-2 max-w-md">
        The page you requested does not exist or has moved.
      </p>
      <Link to="/" className="mt-6">
        <Button>Back to Home</Button>
      </Link>
    </div>
  );
}
