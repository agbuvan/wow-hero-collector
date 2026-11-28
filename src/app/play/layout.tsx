import { PlayShell } from "@/components/PlayShell";

export default function PlayLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PlayShell>{children}</PlayShell>;
}
