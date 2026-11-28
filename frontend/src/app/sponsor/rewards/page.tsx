import type { Metadata } from "next";
import { SponsorRewards } from "./SponsorRewards";

export const metadata: Metadata = { title: "Rewards" };

export default function SponsorRewardsPage() {
  return <SponsorRewards />;
}
