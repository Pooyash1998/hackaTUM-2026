import { AccountMenu } from "@/components/AccountMenu";
import { AppShell, type NavItem } from "@/components/AppShell";
import { LineIcon } from "@/components/LineIcon";
import { SponsorGuard } from "./SponsorShell";

const NAV: NavItem[] = [
  {
    href: "/sponsor",
    label: "Impact",
    exact: true,
    icon: <LineIcon name="chart" className="size-full" />,
  },
  {
    href: "/sponsor/rewards",
    label: "Rewards",
    icon: <LineIcon name="gift" className="size-full" />,
  },
  {
    href: "/sponsor/reports",
    label: "Reports",
    icon: <LineIcon name="fileText" className="size-full" />,
  },
];

export default function SponsorLayout({ children }: LayoutProps<"/sponsor">) {
  return (
    <AppShell nav={NAV} account={<AccountMenu />} roleLabel="Sponsor">
      <SponsorGuard />
      {children}
    </AppShell>
  );
}
