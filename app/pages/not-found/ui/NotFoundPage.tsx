import { Link } from "react-router";
import { Home } from "lucide-react";
import { Button } from "~/shared/ui";

export default function NotFoundPage() {
  return (
    <div className="flex h-screen items-center justify-center bg-gray-100 dark:bg-slate-950 p-4">
      <div className="text-center">
        <p className="text-7xl font-bold text-emerald-500">404</p>
        <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Page not found</h1>
        <p className="mt-2 text-gray-500 dark:text-slate-400">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Button asChild className="mt-6">
          <Link to="/">
            <Home className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
      </div>
    </div>
  );
}
