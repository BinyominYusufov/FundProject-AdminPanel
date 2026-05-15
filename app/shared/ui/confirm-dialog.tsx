import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AlertTriangle } from "lucide-react";
import { Button } from "./button";
import { cn } from "~/shared/lib/cn";

interface ConfirmOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "destructive";
}

interface PendingConfirm extends ConfirmOptions {
  id: number;
  resolve: (value: boolean) => void;
}

type Listener = (pending: PendingConfirm | null) => void;

let pending: PendingConfirm | null = null;
const listeners = new Set<Listener>();
let counter = 1;

function emit() {
  for (const fn of listeners) fn(pending);
}

export function confirmDialog(opts: ConfirmOptions): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    pending = { ...opts, id: counter++, resolve };
    emit();
  });
}

export function ConfirmDialogHost() {
  const [current, setCurrent] = useState<PendingConfirm | null>(pending);

  useEffect(() => {
    const listener: Listener = (p) => setCurrent(p);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  function close(result: boolean) {
    if (!current) return;
    current.resolve(result);
    pending = null;
    emit();
  }

  const open = !!current;
  const isDestructive = current?.variant === "destructive";

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && close(false)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[110] bg-black/40 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          className={cn(
            "fixed left-1/2 top-1/2 z-[111] w-[min(440px,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-2xl",
            "dark:bg-slate-900 dark:border dark:border-slate-700/60",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          )}
        >
          {current && (
            <>
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                    isDestructive
                      ? "bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400"
                      : "bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
                  )}
                >
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <Dialog.Title className="text-base font-semibold text-gray-900 dark:text-white">
                    {current.title}
                  </Dialog.Title>
                  {current.description && (
                    <Dialog.Description className="mt-1.5 text-sm text-gray-500 dark:text-slate-400">
                      {current.description}
                    </Dialog.Description>
                  )}
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <Button variant="outline" onClick={() => close(false)}>
                  {current.cancelLabel ?? "Cancel"}
                </Button>
                <Button
                  variant={isDestructive ? "destructive" : "default"}
                  onClick={() => close(true)}
                >
                  {current.confirmLabel ?? "Confirm"}
                </Button>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
