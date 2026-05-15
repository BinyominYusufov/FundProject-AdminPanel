import { useLayoutEffect } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { Provider, useSelector } from "react-redux";
import type { Route } from "./+types/root";
import { setTheme, readStoredTheme } from "~/features/theme/model/themeSlice";
import { useAppDispatch } from "~/store/hooks";
import { store, type RootState } from "~/store";
import { Toaster, ConfirmDialogHost } from "~/shared/ui";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

function ThemeSync() {
  const dispatch = useAppDispatch();
  useLayoutEffect(() => {
    const stored = readStoredTheme();
    if (stored) dispatch(setTheme(stored));
  }, [dispatch]);
  return null;
}

function InnerLayout({ children }: { children: React.ReactNode }) {
  const theme = useSelector((state: RootState) => state.theme.mode);

  return (
    <html lang="en" className={theme === "dark" ? "dark" : undefined}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="bg-gray-100 dark:bg-slate-950 text-gray-900 dark:text-slate-100 antialiased overflow-hidden transition-colors duration-300">
        <ThemeSync />
        {children}
        <Toaster />
        <ConfirmDialogHost />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <InnerLayout>{children}</InnerLayout>
    </Provider>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-emerald-500">{message}</h1>
        <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">{details}</p>
        {stack && (
          <pre className="mt-6 max-w-2xl overflow-x-auto rounded-lg bg-gray-100 dark:bg-slate-800 p-4 text-left text-sm">
            <code>{stack}</code>
          </pre>
        )}
      </div>
    </main>
  );
}
