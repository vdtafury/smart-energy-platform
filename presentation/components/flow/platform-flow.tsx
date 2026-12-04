"use client";

import { usePathname } from "next/navigation";
import { platformFlowStories } from "@/content/flow-stories";
import { FlowExplainer } from "./flow-explainer";

export function PlatformFlow() {
  const pathname = usePathname();
  const section = pathname.split("/")[2] ?? "overview";
  const story = platformFlowStories[section] ?? platformFlowStories.overview;
  return <FlowExplainer key={story.id} story={story} compact />;
}
