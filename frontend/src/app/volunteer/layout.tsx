import { IdentityGuard, VolunteerFrame } from "./VolunteerShell";

export default function VolunteerLayout({ children }: LayoutProps<"/volunteer">) {
  return (
    <>
      <IdentityGuard />
      <VolunteerFrame>{children}</VolunteerFrame>
    </>
  );
}
