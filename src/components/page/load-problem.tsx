import { Button } from "@/components/user-interface/button";

/** Says what went wrong and offers another attempt. */
export function LoadProblem({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-5 sm:p-6"
    >
      <p className="max-w-[52ch] leading-relaxed">
        {message}
      </p>
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
