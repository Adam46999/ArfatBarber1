// src/components/booking/parts/ServiceOption.jsx
import { FaCut } from "react-icons/fa";
import { GiBeard } from "react-icons/gi";
import Card from "../../ui/Card";

const ICONS = {
  haircut: FaCut,
  beard: GiBeard,
};

export default function ServiceOption({
  id,
  title,
  desc,
  icon = "haircut",
  selected = false,
  onSelect,
  rtl = false,
}) {
  const Icon = ICONS[icon] || FaCut;

  return (
    <Card
      selected={selected}
      onClick={() => onSelect?.(id)}
      className={`h-full min-h-[72px] !rounded-[16px] !p-3.5 sm:!p-4 ${selected ? "!border-[var(--arfat-accent)] !bg-[var(--arfat-selected)] !ring-[var(--arfat-accent)] !shadow-[0_8px_24px_rgba(128,94,22,0.12)]" : "!border-[var(--arfat-border)] !bg-[var(--arfat-surface)] hover:!border-[var(--arfat-accent)] hover:!shadow-[0_8px_20px_rgba(31,24,12,0.07)]"} ${rtl ? "text-right" : ""}`}
    >
      <div className="flex min-h-[44px] items-center gap-3">
        <div className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] border shadow-[0_4px_12px_rgba(128,94,22,0.06)] ${selected ? "border-[var(--arfat-accent)] bg-[var(--arfat-selected)] text-[var(--arfat-accent)]" : "border-[var(--arfat-border)] bg-[var(--arfat-soft)] text-[var(--arfat-accent)]"}`}>
          <Icon className="h-5 w-5" />
        </div>

        <div className="flex-1">
          <h3 className={`text-[15px] font-extrabold sm:text-base ${selected ? "text-[var(--arfat-accent)]" : "text-[var(--arfat-text)]"}`}>{title}</h3>
          {desc ? <p className="mt-1 text-xs font-medium leading-5 text-[var(--arfat-muted)] sm:text-sm">{desc}</p> : null}
        </div>

        {/* مؤشر الاختيار */}
        <div
          className={[
            "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition",
            selected
              ? "border-[var(--arfat-gold-fill)] bg-[var(--arfat-gold-fill)] text-[var(--arfat-on-gold)] shadow-[0_3px_10px_rgba(128,94,22,0.18)]"
              : "border-[var(--arfat-control-border)] bg-[var(--arfat-input)] text-transparent",
          ].join(" ")}
          aria-hidden="true"
        >
          <span className="text-[11px] font-black leading-none">✓</span>
        </div>
      </div>
    </Card>
  );
}
