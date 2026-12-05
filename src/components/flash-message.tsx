import { Alert } from "@/components/ui/feedback";

export function FlashMessage({
  ok,
  error,
}: {
  ok?: string;
  error?: string;
}) {
  if (error) return <Alert tone="error" className="mb-5">{error}</Alert>;
  if (ok) return <Alert tone="success" className="mb-5">{ok}</Alert>;
  return null;
}
