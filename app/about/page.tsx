import Link from "next/link";
import FourthSection from "@/components/FourthSection";

/* About — reached by pulling the badge down on the desk.
   Bio, education, skills, work experience and the studio photo wall. */
export default function AboutPage() {
  return (
    <main className="relative min-h-screen bg-black">
      <Link
        href="/"
        className="label fixed left-5 top-16 z-[200] inline-flex items-center gap-2 text-white mix-blend-difference transition-opacity duration-300 hover:opacity-60 sm:left-7 sm:top-20"
      >
        <span>←</span> Desk
      </Link>
      <FourthSection />
    </main>
  );
}
