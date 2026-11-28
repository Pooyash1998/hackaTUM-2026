import { SeniorAvatar } from "@/components/Avatar";

// Senior face, seeded by name so it stays stable across screens
export function Face({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  return <SeniorAvatar id={name} name={name} size={size} />;
}
