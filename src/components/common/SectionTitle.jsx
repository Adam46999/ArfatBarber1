// src/components/common/SectionTitle.jsx
export default function SectionTitle({ children, icon }) {
  return (
    <div className="text-center mb-7">
      <div className="flex items-center justify-center gap-3">
        {icon && (
          <div className="flex items-center justify-center w-10 h-10 rounded-xl arfat-section-icon">
            {icon}
          </div>
        )}
        <h2 className="arfat-section-title">
          {children}
        </h2>
      </div>
      <span className="arfat-section-line block mx-auto mt-3 rounded-full"></span>
    </div>
  );
}
