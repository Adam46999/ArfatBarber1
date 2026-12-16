import { formatProductPrice } from "../../domain/formatProductPrice.mjs";
import { useState } from "react";
import { FaWhatsapp, FaInfoCircle, FaPen, FaEyeSlash, FaStar, FaRegStar } from "react-icons/fa";

export default function ProductCard({
  product,
  labels,
  onDetails,
  onOrder,
  adminMode = false,
  adminBusy = false,
  onAdminEdit,
  onAdminToggleStock,
  onAdminToggleFeatured,
  onAdminArchive,
}) {
  const [failedImageUrl, setFailedImageUrl] = useState(null);
  const available = product.inStock;
  const price = Number(product.price || 0);

  if (adminMode) {
    return (
      <article className="mp-admin-card">
        <div className="mp-admin-row">
          <button type="button" className="mp-admin-image" aria-label={`${labels.details}: ${product.name}`} onClick={() => onDetails(product)}>
            {product.imageUrl && failedImageUrl !== product.imageUrl ? <img src={product.imageUrl} alt="" loading="lazy" decoding="async" onError={() => setFailedImageUrl(product.imageUrl)} /> : <svg aria-hidden="true" focusable="false" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m3 17 5-5 4 4 4-5 5 6"/></svg>}
          </button>
          <div className="mp-admin-info">
            <h3>{product.name}</h3>
            {product.brand && <p>{product.brand}</p>}
            <strong dir="ltr">{formatProductPrice(price)}</strong>
          </div>
          {product.featured && <FaStar className="mp-featured-icon" aria-label="منتج مميز" />}
        </div>
        <div className="mp-admin-footer">
          <button type="button" className="mp-stock" data-available={available} disabled={adminBusy} aria-pressed={Boolean(available)} onClick={onAdminToggleStock}>{available ? "متوفر" : "غير متوفر"}</button>
          <button type="button" className="mp-edit" disabled={adminBusy} onClick={onAdminEdit}><FaPen aria-hidden="true" /> تعديل</button>
          <details className="mp-actions">
            <summary aria-label={`إجراءات ${product.name}`}>⋯</summary>
            <div className="mp-action-list">
              <button type="button" onClick={() => onDetails(product)}>{labels.details}</button>
              <button type="button" disabled={adminBusy} onClick={onAdminToggleFeatured}>{product.featured ? "إلغاء التمييز" : "تمييز المنتج"}</button>
              {available && <button type="button" disabled={adminBusy} onClick={() => onOrder(product)}>{labels.order}</button>}
              <button type="button" disabled={adminBusy} className="mp-danger" onClick={onAdminArchive}>إخفاء المنتج</button>
            </div>
          </details>
        </div>
      </article>
    );
  }


  return (
    <article
      className={`group overflow-hidden rounded-[12px] border bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] transition sm:rounded-[14px] ${
        available ? "border-black/5" : "border-black/10"
      }`}
    >
      <button
        type="button"
        onClick={() => onDetails(product)}
        className="relative block aspect-[1.12/1] w-full overflow-hidden bg-[#191816]"
      >
        {product.imageUrl && failedImageUrl !== product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            onError={() => setFailedImageUrl(product.imageUrl)}
            className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.03] ${
              available ? "" : "grayscale opacity-55"
            }`}
          />
        ) : (
          <div className="grid h-full w-full place-items-center bg-gradient-to-br from-[#29251f] to-[#0d0d0c]">
            <div className="text-center">
              <div className="font-heading text-base font-black tracking-[0.18em] text-[#e7c77f]">
                ARFAT
              </div>
              <div className="mt-0.5 text-[7px] tracking-[0.3em] text-white/50">
                BARBER
              </div>
            </div>
          </div>
        )}

        {product.featured && (
          <span className="absolute start-2 top-2 rounded-full bg-[#f0d69a] px-2 py-1 text-[8px] font-black text-[#16130e] shadow-sm sm:text-[9px]">
            {labels.recommended}
          </span>
        )}

        {!available && (
          <span className="absolute end-2 top-2 rounded-full bg-black/70 px-2 py-1 text-[8px] font-bold text-white backdrop-blur-sm sm:text-[9px]">
            {labels.outOfStock}
          </span>
        )}
      </button>

      <div className="p-2.5 sm:p-3">
        <button
          type="button"
          onClick={() => onDetails(product)}
          className="block min-w-0 w-full text-start"
        >
          <h3 className="truncate text-[12px] font-black leading-5 text-[#111] sm:text-[14px]">
            {product.name}
          </h3>

          <p className="truncate text-[9px] font-medium text-black/45 sm:text-[11px]">
            {product.brand || ""}
          </p>
        </button>

        <div className="mt-2 flex min-h-[34px] items-end justify-between gap-2">
          <span dir="ltr" className="shrink-0 text-[14px] font-black leading-none text-[#111] sm:text-[17px]">
            {formatProductPrice(price)}
          </span>

          {available ? (
            <div className="flex shrink-0 overflow-hidden rounded-[9px] bg-[#0d0e0e] shadow-sm">
              <button
                type="button"
                onClick={() => onDetails(product)}
                className="grid h-[32px] w-[32px] place-items-center text-[#e6c579] transition active:bg-white/10 active:scale-95 sm:h-[34px] sm:w-[34px]"
                aria-label={labels.details}
              >
                <FaInfoCircle size={15} aria-hidden="true" />
              </button>

              <div className="my-2 w-px bg-white/15" />

              <button
                type="button"
                onClick={() => onOrder(product)}
                className="grid h-[32px] w-[32px] place-items-center text-white transition active:bg-white/10 active:scale-95 sm:h-[34px] sm:w-[34px]"
                aria-label={labels.order}
              >
                <FaWhatsapp size={16} aria-hidden="true" /><span className="mp-order-label">{labels.order}</span>
              </button>
            </div>
          ) : (
            <div className="rounded-lg bg-black/8 px-2.5 py-2 text-[9px] font-black text-black/45 sm:text-[10px]">
              {labels.outOfStock}
            </div>
          )}
        </div>
      </div>

      {/* ADMIN QUICK CONTROLS */}
      {adminMode && (
        <div className="border-t border-black/5 bg-[#faf8f4] p-2">
          <div className="grid grid-cols-[1fr_auto_auto_auto] gap-1.5">
            <button
              type="button"
              disabled={adminBusy}
              onClick={onAdminToggleStock}
              className={`min-h-[40px] rounded-lg px-2 text-[10px] font-black transition active:scale-[0.97] disabled:opacity-50 ${
                product.inStock
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {product.inStock ? "✓ متوفر" : "نفد"}
            </button>

            <button
              type="button"
              disabled={adminBusy}
              onClick={onAdminToggleFeatured}
              className={`grid min-h-[40px] min-w-[40px] place-items-center rounded-lg transition active:scale-[0.97] disabled:opacity-50 ${
                product.featured
                  ? "bg-[#f1d99d] text-[#684912] ring-1 ring-[#c49a3a]/25"
                  : "bg-[#eeeae2] text-[#49433a] ring-1 ring-black/5"
              }`}
              aria-label="مميز"
            >
              {product.featured ? <FaStar size={12} /> : <FaRegStar size={12} />}
            </button>

            <button
              type="button"
              disabled={adminBusy}
              onClick={onAdminEdit}
              className="grid min-h-[40px] min-w-[40px] place-items-center rounded-lg bg-black/5 text-black/55 transition active:scale-[0.97] disabled:opacity-50"
              aria-label="تعديل"
            >
              <FaPen size={11} />
            </button>

            <button
              type="button"
              disabled={adminBusy}
              onClick={onAdminArchive}
              className="grid min-h-[40px] min-w-[40px] place-items-center rounded-lg bg-red-50 text-red-500 transition active:scale-[0.97] disabled:opacity-50"
              aria-label="إخفاء"
            >
              <FaEyeSlash size={12} />
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
