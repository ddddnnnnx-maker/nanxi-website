"use client";

import { usePathname } from "next/navigation";
import ScrollBackground from "./ScrollBackground";
import CustomCursor from "./CustomCursor";
import CornerFrame from "./CornerFrame";
import TopNav from "./TopNav";
import LangToggle from "./LangToggle";

export default function SiteChrome() {
  // The hackathon gallery and game need the native pointer and their own compact controls.
  if (["/hackathons", "/work/hackathon-1"].includes(usePathname())) return null;
  return (
    <>
      <ScrollBackground />
      <CustomCursor />
      <CornerFrame />
      <TopNav />
      <LangToggle />
    </>
  );
}
