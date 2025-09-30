import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Penguin",
  description: "A hand-crafted SVG illustration of a penguin.",
};

export default function PenguinPage() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <svg
        role="img"
        aria-labelledby="penguinTitle penguinDesc"
        viewBox="0 0 200 260"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[min(280px,70vw)] h-auto drop-shadow-[0_25px_45px_rgba(15,23,42,0.28)]"
      >
        <title id="penguinTitle">Gentle penguin standing upright</title>
        <desc id="penguinDesc">
          Stylized illustration of a penguin with a soft white belly, orange beak, and
          outstretched flippers.
        </desc>
        <rect width="200" height="260" rx="36" fill="url(#skyGradient)" />
        <ellipse cx="100" cy="228" rx="56" ry="18" fill="rgba(15, 23, 42, 0.16)" />
        <path
          d="M100 18C62 26 36 90 40 146C44 198 64 236 100 250C136 236 156 198 160 146C164 90 138 26 100 18Z"
          fill="#101827"
        />
        <path
          d="M100 54C82 62 72 100 74 144C76 186 90 218 100 224C110 218 124 186 126 144C128 100 118 62 100 54Z"
          fill="#f6f6f4"
        />
        <path
          d="M100 46C84 48 76 76 78 104C80 130 88 144 100 146C112 144 120 130 122 104C124 76 116 48 100 46Z"
          fill="#fff9f2"
        />
        <path
          d="M52 150C34 154 26 184 40 204C54 222 72 216 72 196C72 178 66 162 52 150Z"
          fill="#0b1424"
        />
        <path
          d="M148 150C166 154 174 184 160 204C146 222 128 216 128 196C128 178 134 162 148 150Z"
          fill="#0b1424"
        />
        <circle cx="86" cy="94" r="12" fill="#ffffff" />
        <circle cx="114" cy="94" r="12" fill="#ffffff" />
        <circle cx="86" cy="96" r="5" fill="#1f2937" />
        <circle cx="114" cy="96" r="5" fill="#1f2937" />
        <circle cx="83" cy="93" r="2" fill="#ffffff" />
        <circle cx="111" cy="93" r="2" fill="#ffffff" />
        <path
          d="M80 116C88 126 112 126 120 116L100 108Z"
          fill="#f3a348"
        />
        <path
          d="M82 116C86 128 114 128 118 116"
          stroke="#b4691e"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M74 214C60 222 60 238 78 244H96C96 230 88 218 74 214Z"
          fill="#f59f0b"
        />
        <path
          d="M126 214C112 218 104 230 104 244H122C140 238 140 222 126 214Z"
          fill="#f59f0b"
        />
        <path
          d="M100 148C90 156 88 176 100 186C112 176 110 156 100 148Z"
          fill="#ffe8c5"
        />
        <path
          d="M90 70C84 84 84 98 90 118"
          stroke="rgba(226, 232, 240, 0.6)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M110 70C116 84 116 98 110 118"
          stroke="rgba(226, 232, 240, 0.6)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient
            id="skyGradient"
            x1="100"
            y1="0"
            x2="100"
            y2="260"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#f5f3ee" />
            <stop offset="65%" stopColor="#e9e2d6" />
            <stop offset="100%" stopColor="#d7c4aa" />
          </linearGradient>
        </defs>
      </svg>
    </main>
  );
}
