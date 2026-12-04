"use client";

/* A plain iPhone-style frame (393×852 logical screen). Children fill the screen. */
export default function PhoneFrame({
  children,
  width = 320,
  className = "",
}: {
  children: React.ReactNode;
  width?: number;
  className?: string;
}) {
  const h = (width * 852) / 393;
  return (
    <div
      className={`relative shrink-0 ${className}`}
      style={{
        width: width + 22,
        height: h + 22,
        borderRadius: width * 0.17,
        padding: 11,
        background: "linear-gradient(145deg,#2c2d31,#0d0d0f 40%,#26272b)",
        boxShadow:
          "0 0 0 1.5px #3b3c41, inset 0 0 0 2px #050506, 0 40px 80px -30px rgba(0,0,0,.55), 0 18px 30px -18px rgba(0,0,0,.45)",
      }}
    >
      <div className="relative h-full w-full overflow-hidden bg-black" style={{ borderRadius: width * 0.14 }}>
        {children}
        {/* dynamic island */}
        <div
          className="pointer-events-none absolute left-1/2 top-[10px] -translate-x-1/2 rounded-full bg-black"
          style={{ width: width * 0.3, height: width * 0.085 }}
        />
      </div>
    </div>
  );
}
