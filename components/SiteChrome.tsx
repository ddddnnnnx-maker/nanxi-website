"use client";

import { usePathname } from "next/navigation";
import ScrollBackground from "./ScrollBackground";
import CustomCursor from "./CustomCursor";
import CornerFrame from "./CornerFrame";
import TopNav from "./TopNav";
import LangToggle from "./LangToggle";

export default function SiteChrome() {
  // The embedded game needs the native pointer and its own compact controls.
  if (usePathname() === "/work/hackathon-1") return null;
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
