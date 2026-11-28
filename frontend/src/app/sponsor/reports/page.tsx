import type { Metadata } from "next";
import { ReportView } from "./ReportView";

export const metadata: Metadata = { title: "Reports" };

export default function SponsorReportsPage() {
  return <ReportView />;
}
