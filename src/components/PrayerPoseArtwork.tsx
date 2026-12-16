import type { PrayerPoseArtworkKey } from "@/lib/arena-kuis-data";

type Props = {
  pose: PrayerPoseArtworkKey;
  size?: "sm" | "md" | "lg";
  hideLabel?: boolean;
};

const POSE_ARIA: Record<PrayerPoseArtworkKey, string> = {
  berdiri: "Ilustrasi gerakan sholat posisi berdiri",
  takbir: "Ilustrasi gerakan sholat mengangkat kedua tangan",
  sedekap: "Ilustrasi gerakan sholat tangan di depan dada",
  rukuk: "Ilustrasi gerakan sholat membungkuk",
  iktidal: "Ilustrasi gerakan sholat berdiri tegak setelah membungkuk",
  sujud: "Ilustrasi gerakan sholat dahi di atas sajadah",
  duduk: "Ilustrasi gerakan sholat duduk di atas sajadah",
  tasyahud: "Ilustrasi gerakan sholat duduk dengan jari menunjuk",
  salam: "Ilustrasi gerakan sholat menoleh ke samping",
};

/**
 * Ilustrasi gerakan sholat anak muslim (baju koko putih, sarung hijau, peci hitam)
 * yang jelas dan tidak abstrak untuk proyektor kelas.
 */
export function PrayerPoseArtwork({ pose, size = "md", hideLabel = true }: Props) {
  const sizeClass =
    size === "lg" ? "h-48 w-64 sm:h-56 sm:w-72" : size === "sm" ? "h-24 w-32" : "h-36 w-48";

  return (
    <div className="flex items-center justify-center rounded-2xl border border-sky-200/80 bg-gradient-to-b from-sky-50 via-emerald-50/40 to-amber-50/60 p-3">
      <svg
        viewBox="0 0 200 150"
        className={sizeClass}
        role="img"
        aria-label={hideLabel ? "Ilustrasi gerakan sholat" : POSE_ARIA[pose]}
      >
        {/* Lantai masjid lembut & sajadah hijau-emas */}
        <ellipse cx="100" cy="134" rx="82" ry="8" fill="#cbd5e1" opacity="0.45" />
        <rect x="28" y="122" width="144" height="14" rx="7" fill="#0f5132" />
        <rect x="38" y="125" width="124" height="8" rx="4" fill="#f59e0b" opacity="0.55" />

        {pose === "berdiri" && (
          <g>
            {/* Kaki & Sarung */}
            <rect x="84" y="80" width="32" height="40" rx="5" fill="#0f4734" />
            <path d="M84 92 H116 M84 106 H116 M96 80 V120 M106 80 V120" stroke="#e5d6ac" strokeWidth="1.4" opacity="0.68" />
            <ellipse cx="92" cy="122" rx="6" ry="3.5" fill="#f2c6a7" />
            <ellipse cx="108" cy="122" rx="6" ry="3.5" fill="#f2c6a7" />
            {/* Baju koko */}
            <rect x="80" y="45" width="40" height="38" rx="9" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.8" />
            <line x1="100" y1="46" x2="100" y2="82" stroke="#94a3b8" strokeWidth="2.2" />
            <line x1="96" y1="47" x2="96" y2="66" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="2 2" />
            <line x1="104" y1="47" x2="104" y2="66" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="2 2" />
            <rect x="108" y="54" width="7" height="8" rx="1" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
            {/* Kedua tangan lurus di samping badan */}
            <line x1="76" y1="53" x2="73" y2="82" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <line x1="124" y1="53" x2="127" y2="82" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <line x1="76" y1="53" x2="73" y2="82" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="124" y1="53" x2="127" y2="82" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="73" cy="84" r="4.5" fill="#f2c6a7" />
            <circle cx="127" cy="84" r="4.5" fill="#f2c6a7" />
            {/* Kepala & Peci */}
            <circle cx="100" cy="29" r="14" fill="#f2c6a7" />
            <path d="M88 9 L112 9 L114 22 L86 22 Z" fill="#111316" />
            <circle cx="95" cy="29" r="1.7" fill="#1e1b18" />
            <circle cx="105" cy="29" r="1.7" fill="#1e1b18" />
            <path d="M96 35 Q100 37.5 104 35" fill="none" stroke="#c06c64" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}

        {pose === "takbir" && (
          <g>
            <rect x="84" y="80" width="32" height="40" rx="5" fill="#0f4734" />
            <path d="M84 92 H116 M84 106 H116 M96 80 V120 M106 80 V120" stroke="#e5d6ac" strokeWidth="1.4" opacity="0.68" />
            <ellipse cx="92" cy="122" rx="6" ry="3.5" fill="#f2c6a7" />
            <ellipse cx="108" cy="122" rx="6" ry="3.5" fill="#f2c6a7" />
            <rect x="80" y="45" width="40" height="38" rx="9" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.8" />
            <line x1="100" y1="46" x2="100" y2="82" stroke="#94a3b8" strokeWidth="2.2" />
            <rect x="108" y="54" width="7" height="8" rx="1" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
            {/* Tangan terangkat sejajar telinga */}
            <path d="M81 51 L60 40 L67 24" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M119 51 L140 40 L133 24" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M81 51 L60 40 L67 24" fill="none" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M119 51 L140 40 L133 24" fill="none" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx="67" cy="21" rx="4.5" ry="6" fill="#f2c6a7" />
            <ellipse cx="133" cy="21" rx="4.5" ry="6" fill="#f2c6a7" />
            <circle cx="100" cy="29" r="14" fill="#f2c6a7" />
            <path d="M88 9 L112 9 L114 22 L86 22 Z" fill="#111316" />
            <circle cx="95" cy="29" r="1.7" fill="#1e1b18" />
            <circle cx="105" cy="29" r="1.7" fill="#1e1b18" />
            <path d="M96 35 Q100 37.5 104 35" fill="none" stroke="#c06c64" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}

        {pose === "sedekap" && (
          <g>
            <rect x="84" y="80" width="32" height="40" rx="5" fill="#0f4734" />
            <path d="M84 92 H116 M84 106 H116 M96 80 V120 M106 80 V120" stroke="#e5d6ac" strokeWidth="1.4" opacity="0.68" />
            <ellipse cx="92" cy="122" rx="6" ry="3.5" fill="#f2c6a7" />
            <ellipse cx="108" cy="122" rx="6" ry="3.5" fill="#f2c6a7" />
            <rect x="80" y="45" width="40" height="38" rx="9" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.8" />
            {/* Tangan bersedekap di depan dada (kanan di atas kiri) */}
            <path d="M81 52 L75 64 L106 64" fill="none" stroke="#ffffff" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M119 52 L124 64 L94 64" fill="none" stroke="#f8fafc" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M90 64 H110" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
            <ellipse cx="96" cy="63" rx="6" ry="4" fill="#f2c6a7" />
            <circle cx="100" cy="29" r="14" fill="#f2c6a7" />
            <path d="M88 9 L112 9 L114 22 L86 22 Z" fill="#111316" />
            <circle cx="95" cy="30" r="1.7" fill="#1e1b18" />
            <circle cx="105" cy="30" r="1.7" fill="#1e1b18" />
            <path d="M96 36 Q100 38 104 36" fill="none" stroke="#c06c64" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}

        {pose === "iktidal" && (
          <g>
            {/* Tegak dengan tanda panah naik lembut di kedua sisi bahu */}
            <path d="M52 72 L52 44 M46 51 L52 43 L58 51" fill="none" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.65" />
            <path d="M148 72 L148 44 M142 51 L148 43 L154 51" fill="none" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.65" />
            <rect x="84" y="80" width="32" height="40" rx="5" fill="#0f4734" />
            <path d="M84 92 H116 M84 106 H116 M96 80 V120 M106 80 V120" stroke="#e5d6ac" strokeWidth="1.4" opacity="0.68" />
            <ellipse cx="92" cy="122" rx="6" ry="3.5" fill="#f2c6a7" />
            <ellipse cx="108" cy="122" rx="6" ry="3.5" fill="#f2c6a7" />
            <rect x="80" y="45" width="40" height="38" rx="9" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.8" />
            <line x1="100" y1="46" x2="100" y2="82" stroke="#94a3b8" strokeWidth="2" />
            <rect x="108" y="54" width="7" height="8" rx="1" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
            <line x1="76" y1="53" x2="73" y2="83" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <line x1="124" y1="53" x2="127" y2="83" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <circle cx="73" cy="84" r="4.5" fill="#f2c6a7" />
            <circle cx="127" cy="84" r="4.5" fill="#f2c6a7" />
            <circle cx="100" cy="29" r="14" fill="#f2c6a7" />
            <path d="M88 9 L112 9 L114 22 L86 22 Z" fill="#111316" />
            <circle cx="95" cy="29" r="1.7" fill="#1e1b18" />
            <circle cx="105" cy="29" r="1.7" fill="#1e1b18" />
            <path d="M96 35 Q100 37.5 104 35" fill="none" stroke="#c06c64" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}

        {pose === "rukuk" && (
          <g>
            {/* Kaki tegak */}
            <rect x="56" y="72" width="26" height="48" rx="5" fill="#0f4734" />
            <path d="M56 88 H82 M56 104 H82 M69 72 V120" stroke="#e5d6ac" strokeWidth="1.4" opacity="0.68" />
            <ellipse cx="69" cy="122" rx="8" ry="3.8" fill="#f2c6a7" />
            {/* Punggung rata horizontal 90 derajat */}
            <rect x="58" y="46" width="54" height="28" rx="9" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.8" />
            {/* Tangan lurus memegang lutut */}
            <path d="M100 62 L85 83 L74 83" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M100 62 L85 83 L74 83" fill="none" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="73" cy="83" r="5" fill="#f2c6a7" />
            {/* Kepala sejajar punggung */}
            <circle cx="126" cy="58" r="13.5" fill="#f2c6a7" />
            <rect x="128" y="43" width="12" height="20" rx="3.5" fill="#111316" />
            <circle cx="131" cy="61" r="1.7" fill="#1e1b18" />
          </g>
        )}

        {pose === "sujud" && (
          <g>
            {/* Kaki menekuk lutut menyentuh sajadah */}
            <path d="M46 112 L74 88 L88 109 L60 122 Z" fill="#0f4734" />
            <ellipse cx="46" cy="118" rx="6" ry="4" fill="#f2c6a7" />
            {/* Badan condong ke depan */}
            <path d="M68 82 Q94 77 118 100 L103 114 Q80 98 63 96 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.8" />
            {/* Lengan dan telapak tangan terbuka di sajadah */}
            <path d="M111 100 L129 118 L143 118" fill="none" stroke="#ffffff" strokeWidth="8.5" strokeLinecap="round" />
            <ellipse cx="144" cy="119" rx="7" ry="3.5" fill="#f2c6a7" />
            {/* Dahi dan hidung menempel sajadah */}
            <circle cx="134" cy="110" r="12.5" fill="#f2c6a7" />
            <rect x="129" y="93" width="16" height="13" rx="3" fill="#111316" transform="rotate(35 137 100)" />
          </g>
        )}

        {(pose === "duduk" || pose === "tasyahud" || pose === "salam") && (
          <g>
            {/* Kaki duduk di atas kaki kiri */}
            <rect x="74" y="96" width="52" height="25" rx="9" fill="#0f4734" />
            <path d="M74 108 H126 M96 96 V121 M106 96 V121" stroke="#e5d6ac" strokeWidth="1.4" opacity="0.68" />
            {/* Baju koko tegak duduk */}
            <rect x="80" y="57" width="40" height="41" rx="9" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.8" />
            <line x1="100" y1="58" x2="100" y2="96" stroke="#94a3b8" strokeWidth="2" />
            <rect x="108" y="65" width="7" height="8" rx="1" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
            {/* Lengan di atas paha */}
            <path d="M81 65 L75 96" stroke="#ffffff" strokeWidth="8.5" strokeLinecap="round" />
            <circle cx="75" cy="98" r="4.5" fill="#f2c6a7" />
            <path d="M119 65 L125 96" stroke="#ffffff" strokeWidth="8.5" strokeLinecap="round" />
            {pose === "tasyahud" ? (
              <>
                <circle cx="125" cy="97" r="4.5" fill="#f2c6a7" />
                {/* Jari telunjuk kanan menunjuk ke depan */}
                <line x1="127" y1="95" x2="142" y2="91" stroke="#f2c6a7" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="145" cy="90" r="2.2" fill="#f59e0b" />
              </>
            ) : (
              <circle cx="125" cy="98" r="4.5" fill="#f2c6a7" />
            )}

            {/* Kepala & Peci */}
            <circle cx="100" cy="40" r="14" fill="#f2c6a7" />
            <path d="M88 20 L112 20 L114 33 L86 33 Z" fill="#111316" />
            {pose === "salam" ? (
              <>
                {/* Menoleh ke kanan dengan panah arah */}
                <circle cx="106" cy="40" r="1.8" fill="#1e1b18" />
                <path d="M102 45 Q106 47 109 45" fill="none" stroke="#c06c64" strokeWidth="1.4" strokeLinecap="round" />
                <path d="M122 36 Q137 40 122 46" fill="none" stroke="#059669" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M129 37 L135 40 L129 44" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="95" cy="40" r="1.7" fill="#1e1b18" />
                <circle cx="105" cy="40" r="1.7" fill="#1e1b18" />
                <path d="M96 46 Q100 48.5 104 46" fill="none" stroke="#c06c64" strokeWidth="1.5" strokeLinecap="round" />
              </>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
