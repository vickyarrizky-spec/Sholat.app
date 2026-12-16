import type { PosePreviewKey } from "../sim/petualangan";

const LABELS: Record<PosePreviewKey, string> = {
  takbir: "Ilustrasi Gerakan A",
  sedekap: "Ilustrasi Gerakan",
  rukuk: "Ilustrasi Gerakan B",
  iktidal: "Ilustrasi Gerakan",
  sujud: "Ilustrasi Gerakan C",
  duduk: "Ilustrasi Gerakan",
  salam: "Ilustrasi Gerakan D",
  wudu: "Ilustrasi Persiapan",
};

/** Clean, kid-friendly SVG illustration for visual matching questions without leaking the answer label. */
export function PoseIllustration({ pose }: { pose: PosePreviewKey }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-gradient-to-b from-secondary/60 to-card p-3">
      <svg
        viewBox="0 0 180 130"
        className="h-28 w-40"
        role="img"
        aria-label={LABELS[pose]}
      >
        {/* Sajadah mat */}
        <rect x="26" y="108" width="128" height="12" rx="6" fill="#17543c" />
        <rect x="34" y="111" width="112" height="6" rx="3" fill="#efc552" opacity="0.65" />

        {pose === "takbir" && (
          <g>
            {/* Legs / Sarung */}
            <rect x="76" y="68" width="28" height="36" rx="4" fill="#184f36" />
            <path d="M76 80 H104 M76 92 H104 M90 68 V104" stroke="#efc552" strokeWidth="1.2" opacity="0.6" />
            <ellipse cx="83" cy="107" rx="5" ry="3" fill="#e8b892" />
            <ellipse cx="97" cy="107" rx="5" ry="3" fill="#e8b892" />
            {/* Torso Baju Koko */}
            <rect x="73" y="38" width="34" height="33" rx="7" fill="#f7f8fa" stroke="#cfd5df" strokeWidth="1.5" />
            <line x1="90" y1="40" x2="90" y2="62" stroke="#b8c0cc" strokeWidth="2" />
            {/* Raised arms */}
            <path d="M74 44 L56 34 L63 22" fill="none" stroke="#f7f8fa" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M106 44 L124 34 L117 22" fill="none" stroke="#f7f8fa" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="63" cy="20" r="4.5" fill="#e8b892" />
            <circle cx="117" cy="20" r="4.5" fill="#e8b892" />
            {/* Head + Peci */}
            <circle cx="90" cy="24" r="12" fill="#e8b892" />
            <rect x="79" y="8" width="22" height="10" rx="3" fill="#181b1a" />
            <circle cx="86" cy="24" r="1.5" fill="#2c1d16" />
            <circle cx="94" cy="24" r="1.5" fill="#2c1d16" />
            <path d="M87 29 Q90 31.5 93 29" fill="none" stroke="#b56757" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}

        {pose === "rukuk" && (
          <g>
            {/* Legs */}
            <rect x="52" y="64" width="24" height="40" rx="4" fill="#184f36" />
            <path d="M52 78 H76 M52 91 H76 M64 64 V104" stroke="#efc552" strokeWidth="1.2" opacity="0.6" />
            <ellipse cx="64" cy="107" rx="7" ry="3.5" fill="#e8b892" />
            {/* Bent back horizontal */}
            <rect x="55" y="42" width="46" height="24" rx="8" fill="#f7f8fa" stroke="#cfd5df" strokeWidth="1.5" />
            {/* Arms holding knee */}
            <path d="M90 56 L78 74 L67 74" fill="none" stroke="#f7f8fa" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="66" cy="74" r="4.5" fill="#e8b892" />
            {/* Head horizontal */}
            <circle cx="112" cy="52" r="12" fill="#e8b892" />
            <path d="M110 40 L122 40 L122 52 Z" fill="#181b1a" />
            <rect x="114" y="38" width="11" height="17" rx="3" fill="#181b1a" />
            <circle cx="117" cy="54" r="1.5" fill="#2c1d16" />
          </g>
        )}

        {pose === "sujud" && (
          <g>
            {/* Bent legs / knees on floor */}
            <path d="M44 98 L68 78 L80 96 L56 107 Z" fill="#184f36" />
            <ellipse cx="44" cy="104" rx="5" ry="3.5" fill="#e8b892" />
            {/* Torso angled down */}
            <path d="M62 72 Q84 68 104 88 L92 100 Q72 86 58 84 Z" fill="#f7f8fa" stroke="#cfd5df" strokeWidth="1.5" />
            {/* Arms forward hands on mat */}
            <path d="M98 88 L114 104 L125 104" fill="none" stroke="#f7f8fa" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="126" cy="105" rx="6" ry="3" fill="#e8b892" />
            {/* Head forehead touching mat */}
            <circle cx="117" cy="96" r="11" fill="#e8b892" />
            <rect x="114" y="81" width="14" height="12" rx="3" fill="#181b1a" transform="rotate(35 120 88)" />
          </g>
        )}

        {(pose === "sedekap" || pose === "iktidal") && (
          <g>
            <rect x="76" y="68" width="28" height="36" rx="4" fill="#184f36" />
            <path d="M76 80 H104 M76 92 H104 M90 68 V104" stroke="#efc552" strokeWidth="1.2" opacity="0.6" />
            <ellipse cx="83" cy="107" rx="5" ry="3" fill="#e8b892" />
            <ellipse cx="97" cy="107" rx="5" ry="3" fill="#e8b892" />
            <rect x="73" y="38" width="34" height="33" rx="7" fill="#f7f8fa" stroke="#cfd5df" strokeWidth="1.5" />
            {pose === "sedekap" ? (
              <>
                <path d="M74 45 L72 56 L93 56" fill="none" stroke="#f7f8fa" strokeWidth="7" strokeLinecap="round" />
                <path d="M106 45 L108 56 L87 56" fill="none" stroke="#f7f8fa" strokeWidth="7" strokeLinecap="round" />
                <circle cx="90" cy="56" r="4.5" fill="#e8b892" />
              </>
            ) : (
              <>
                <line x1="70" y1="45" x2="68" y2="68" stroke="#f7f8fa" strokeWidth="7" strokeLinecap="round" />
                <line x1="110" y1="45" x2="112" y2="68" stroke="#f7f8fa" strokeWidth="7" strokeLinecap="round" />
              </>
            )}
            <circle cx="90" cy="24" r="12" fill="#e8b892" />
            <rect x="79" y="8" width="22" height="10" rx="3" fill="#181b1a" />
            <circle cx="86" cy="24" r="1.5" fill="#2c1d16" />
            <circle cx="94" cy="24" r="1.5" fill="#2c1d16" />
            <path d="M87 29 Q90 31.5 93 29" fill="none" stroke="#b56757" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}

        {(pose === "duduk" || pose === "salam") && (
          <g>
            <rect x="68" y="84" width="44" height="22" rx="8" fill="#184f36" />
            <path d="M68 95 H112 M90 84 V106" stroke="#efc552" strokeWidth="1.2" opacity="0.6" />
            <rect x="73" y="52" width="34" height="34" rx="7" fill="#f7f8fa" stroke="#cfd5df" strokeWidth="1.5" />
            <path d="M74 58 L70 84" stroke="#f7f8fa" strokeWidth="7" strokeLinecap="round" />
            <path d="M106 58 L110 84" stroke="#f7f8fa" strokeWidth="7" strokeLinecap="round" />
            <circle cx="70" cy="86" r="4" fill="#e8b892" />
            <circle cx="110" cy="86" r="4" fill="#e8b892" />
            <circle cx="90" cy="36" r="12.5" fill="#e8b892" />
            <rect x="78.5" y="19" width="23" height="10" rx="3" fill="#181b1a" />
            {pose === "salam" ? (
              <>
                <circle cx="95" cy="36" r="1.5" fill="#2c1d16" />
                <path d="M106 32 Q118 36 106 42" fill="none" stroke="#319987" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M111 33 L116 36 L111 39" fill="none" stroke="#319987" strokeWidth="2" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="86" cy="36" r="1.5" fill="#2c1d16" />
                <circle cx="94" cy="36" r="1.5" fill="#2c1d16" />
              </>
            )}
          </g>
        )}

        {pose === "wudu" && (
          <g>
            {/* Friendly water droplets & clean basin */}
            <path d="M90 22 C74 44 64 56 64 68 C64 82 75 93 90 93 C105 93 116 82 116 68 C116 56 106 44 90 22 Z" fill="#5bc0db" stroke="#2f85a6" strokeWidth="2" />
            <path d="M77 67 Q79 56 86 48" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
            <circle cx="46" cy="48" r="6" fill="#77cdd5" />
            <circle cx="134" cy="44" r="5" fill="#77cdd5" />
            <circle cx="128" cy="78" r="4" fill="#77cdd5" />
          </g>
        )}
      </svg>
    </div>
  );
}
