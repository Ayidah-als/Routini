interface TaskTreeProps {
  progress: number; // 0-100
  completedCount: number;
}

export function TaskTree({ progress, completedCount }: TaskTreeProps) {
  const stage = progress === 0 ? 0
    : progress < 25 ? 1
    : progress < 50 ? 2
    : progress < 75 ? 3
    : progress < 100 ? 4
    : 5;

  const stageLabels = ["ابدأ مهامك لتنمو شجرتك 🌱", "بداية جيدة! 🌿", "أكثر من النصف! 💪", "رائع، تقدم ممتاز! 🌳", "أوشكت على الإنجاز! 🌟", "أنجزت يومك كاملاً! 🎉"];

  return (
    <div className="flex flex-col items-center gap-2 py-2 select-none">
      <div className="relative transition-all duration-700 ease-out" style={{ height: stage === 0 ? 60 : 80 + stage * 20 }}>
        <TreeSVG stage={stage} />
      </div>
      <p className="text-xs text-muted-foreground text-center font-medium">{stageLabels[stage]}</p>
      {completedCount > 0 && (
        <span className="text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full font-semibold">
          {completedCount} مهمة منجزة
        </span>
      )}
    </div>
  );
}

function TreeSVG({ stage }: { stage: number }) {
  if (stage === 0) {
    return (
      <svg width="60" height="60" viewBox="0 0 60 60" fill="none" className="drop-shadow-sm">
        <ellipse cx="30" cy="55" rx="18" ry="4" fill="#d4b896" opacity="0.4" />
        <rect x="27" y="38" width="6" height="16" rx="3" fill="#a0785a" />
        <ellipse cx="30" cy="32" rx="10" ry="10" fill="#4ade80" opacity="0.5" />
        <ellipse cx="30" cy="30" rx="8" ry="8" fill="#22c55e" opacity="0.7" />
        <circle cx="30" cy="30" r="5" fill="#16a34a" />
      </svg>
    );
  }
  if (stage === 1) {
    return (
      <svg width="70" height="90" viewBox="0 0 70 90" fill="none" className="drop-shadow-sm">
        <ellipse cx="35" cy="86" rx="22" ry="4" fill="#d4b896" opacity="0.4" />
        <rect x="31" y="55" width="8" height="30" rx="4" fill="#a0785a" />
        <ellipse cx="35" cy="50" rx="18" ry="14" fill="#4ade80" opacity="0.4" />
        <ellipse cx="35" cy="45" rx="15" ry="18" fill="#22c55e" opacity="0.6" />
        <ellipse cx="35" cy="38" rx="12" ry="14" fill="#16a34a" opacity="0.9" />
        <ellipse cx="22" cy="52" rx="8" ry="6" fill="#22c55e" opacity="0.5" />
        <ellipse cx="48" cy="52" rx="8" ry="6" fill="#22c55e" opacity="0.5" />
      </svg>
    );
  }
  if (stage === 2) {
    return (
      <svg width="90" height="110" viewBox="0 0 90 110" fill="none" className="drop-shadow-md">
        <ellipse cx="45" cy="106" rx="28" ry="5" fill="#d4b896" opacity="0.4" />
        <rect x="40" y="68" width="10" height="36" rx="5" fill="#8b6342" />
        <line x1="45" y1="80" x2="30" y2="70" stroke="#8b6342" strokeWidth="4" strokeLinecap="round" />
        <line x1="45" y1="80" x2="60" y2="70" stroke="#8b6342" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="45" cy="58" rx="26" ry="20" fill="#4ade80" opacity="0.4" />
        <ellipse cx="45" cy="50" rx="22" ry="24" fill="#22c55e" opacity="0.6" />
        <ellipse cx="45" cy="42" rx="18" ry="20" fill="#16a34a" opacity="0.85" />
        <ellipse cx="27" cy="60" rx="12" ry="9" fill="#22c55e" opacity="0.6" />
        <ellipse cx="63" cy="60" rx="12" ry="9" fill="#22c55e" opacity="0.6" />
        <ellipse cx="45" cy="30" rx="12" ry="10" fill="#15803d" />
      </svg>
    );
  }
  if (stage === 3) {
    return (
      <svg width="110" height="130" viewBox="0 0 110 130" fill="none" className="drop-shadow-md">
        <ellipse cx="55" cy="126" rx="34" ry="5" fill="#d4b896" opacity="0.4" />
        <rect x="49" y="82" width="12" height="42" rx="6" fill="#7c5336" />
        <line x1="55" y1="100" x2="32" y2="85" stroke="#7c5336" strokeWidth="5" strokeLinecap="round" />
        <line x1="55" y1="95" x2="78" y2="80" stroke="#7c5336" strokeWidth="5" strokeLinecap="round" />
        <line x1="55" y1="108" x2="38" y2="98" stroke="#7c5336" strokeWidth="4" strokeLinecap="round" />
        <line x1="55" y1="105" x2="72" y2="96" stroke="#7c5336" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="55" cy="68" rx="34" ry="26" fill="#4ade80" opacity="0.35" />
        <ellipse cx="55" cy="58" rx="28" ry="30" fill="#22c55e" opacity="0.55" />
        <ellipse cx="55" cy="48" rx="22" ry="24" fill="#16a34a" opacity="0.8" />
        <ellipse cx="30" cy="70" rx="16" ry="12" fill="#22c55e" opacity="0.6" />
        <ellipse cx="80" cy="70" rx="16" ry="12" fill="#22c55e" opacity="0.6" />
        <ellipse cx="55" cy="32" rx="16" ry="14" fill="#15803d" />
        <ellipse cx="38" cy="46" rx="10" ry="8" fill="#166534" opacity="0.7" />
        <ellipse cx="72" cy="46" rx="10" ry="8" fill="#166534" opacity="0.7" />
      </svg>
    );
  }
  if (stage === 4) {
    return (
      <svg width="130" height="150" viewBox="0 0 130 150" fill="none" className="drop-shadow-lg">
        <ellipse cx="65" cy="146" rx="40" ry="6" fill="#d4b896" opacity="0.4" />
        <rect x="58" y="96" width="14" height="48" rx="7" fill="#6b4226" />
        <line x1="65" y1="120" x2="35" y2="100" stroke="#6b4226" strokeWidth="6" strokeLinecap="round" />
        <line x1="65" y1="112" x2="95" y2="92" stroke="#6b4226" strokeWidth="6" strokeLinecap="round" />
        <line x1="65" y1="130" x2="42" y2="118" stroke="#6b4226" strokeWidth="4" strokeLinecap="round" />
        <line x1="65" y1="126" x2="88" y2="114" stroke="#6b4226" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="65" cy="78" rx="42" ry="32" fill="#4ade80" opacity="0.3" />
        <ellipse cx="65" cy="66" rx="34" ry="36" fill="#22c55e" opacity="0.5" />
        <ellipse cx="65" cy="54" rx="26" ry="28" fill="#16a34a" opacity="0.75" />
        <ellipse cx="34" cy="82" rx="20" ry="15" fill="#22c55e" opacity="0.6" />
        <ellipse cx="96" cy="82" rx="20" ry="15" fill="#22c55e" opacity="0.6" />
        <ellipse cx="65" cy="36" rx="20" ry="18" fill="#15803d" />
        <ellipse cx="44" cy="56" rx="14" ry="10" fill="#166534" opacity="0.75" />
        <ellipse cx="86" cy="56" rx="14" ry="10" fill="#166534" opacity="0.75" />
        <ellipse cx="65" cy="24" rx="12" ry="12" fill="#14532d" />
        {/* Small flowers */}
        <circle cx="50" cy="40" r="3" fill="#fbbf24" opacity="0.8" />
        <circle cx="80" cy="36" r="3" fill="#fbbf24" opacity="0.8" />
        <circle cx="65" cy="18" r="3" fill="#f472b6" opacity="0.8" />
      </svg>
    );
  }
  // stage 5 - full bloom
  return (
    <svg width="140" height="160" viewBox="0 0 140 160" fill="none" className="drop-shadow-lg">
      <ellipse cx="70" cy="156" rx="44" ry="6" fill="#d4b896" opacity="0.4" />
      <rect x="63" y="102" width="14" height="52" rx="7" fill="#5c3317" />
      <line x1="70" y1="128" x2="36" y2="106" stroke="#5c3317" strokeWidth="6" strokeLinecap="round" />
      <line x1="70" y1="118" x2="104" y2="96" stroke="#5c3317" strokeWidth="6" strokeLinecap="round" />
      <line x1="70" y1="140" x2="46" y2="126" stroke="#5c3317" strokeWidth="5" strokeLinecap="round" />
      <line x1="70" y1="135" x2="94" y2="122" stroke="#5c3317" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="70" cy="82" rx="46" ry="36" fill="#4ade80" opacity="0.3" />
      <ellipse cx="70" cy="68" rx="38" ry="40" fill="#22c55e" opacity="0.5" />
      <ellipse cx="70" cy="56" rx="30" ry="32" fill="#16a34a" opacity="0.75" />
      <ellipse cx="36" cy="88" rx="24" ry="18" fill="#22c55e" opacity="0.6" />
      <ellipse cx="104" cy="88" rx="24" ry="18" fill="#22c55e" opacity="0.6" />
      <ellipse cx="70" cy="38" rx="24" ry="22" fill="#15803d" />
      <ellipse cx="46" cy="60" rx="16" ry="12" fill="#166534" opacity="0.75" />
      <ellipse cx="94" cy="60" rx="16" ry="12" fill="#166534" opacity="0.75" />
      <ellipse cx="70" cy="22" rx="14" ry="14" fill="#14532d" />
      {/* Flowers & fruits */}
      <circle cx="52" cy="44" r="4" fill="#fbbf24" />
      <circle cx="88" cy="40" r="4" fill="#fbbf24" />
      <circle cx="70" cy="14" r="4" fill="#f472b6" />
      <circle cx="36" cy="72" r="3" fill="#fb923c" opacity="0.9" />
      <circle cx="104" cy="70" r="3" fill="#fb923c" opacity="0.9" />
      <circle cx="46" cy="36" r="3" fill="#f472b6" opacity="0.8" />
      <circle cx="92" cy="32" r="3" fill="#fbbf24" opacity="0.9" />
      {/* Glow */}
      <ellipse cx="70" cy="55" rx="45" ry="40" fill="#fef08a" opacity="0.07" />
    </svg>
  );
}
