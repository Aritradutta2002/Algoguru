import type { Metadata } from "next";
import FrontendInterviewHubView from "@/features/interview/FrontendInterviewHubView";

export const metadata: Metadata = {
  title: "Frontend Interview Preparation | AlgoGuru",
  description:
    "Prepare for frontend interviews across JavaScript, React, Angular, HTML, CSS, browser internals, performance, security and frontend system design with diagrams and in-depth answers.",
};

export default function FrontendInterviewPage() {
  return <FrontendInterviewHubView />;
}
