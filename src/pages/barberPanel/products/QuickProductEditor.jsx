import { prepareProductImage } from "../../../services/productImageProcessor.mjs";
import { useEffect, useRef, useState } from "react";
import { FaTimes, FaImage, FaChevronDown, FaImages, FaCamera } from "react-icons/fa";

const EMPTY_PRODUCT = {
  name: { ar: "", he: "", en: "" },
  description: { ar: "", he: "", en: "" },
  brand: "",
  price: "",
  category: "styling",
  imageUrl: "",
  featured: false,
  inStock: true,
  active: true,
  sortOrder: 0,
};

const CATEGORIES = [
  ["hair_care", "عناية بالشعر"],
  ["beard_care", "عناية باللحية"],
  ["styling", "تصفيف"],
  ["tools", "أدوات"],
  ["bundles", "باقات"],
];

export default function QuickProductEditor({
  product,
  open,
  saving,
  onClose,
  onSave,
  onDraftChange,
}) {
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [validationError, setValidationError] = useState(null);
  const submitLock = useRef(false);
const [imageSaving,setImageSaving] = useState(false);
  const nameInputRef = useRef(null);
  const priceInputRef = useRef(null);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [language, setLanguage] = useState("ar");
  const [nativeImageFile,setNativeImageFile]=useState(null);
const [nativePreview,setNativePreview]=useState("");
const [nativeImageError,setNativeImageError]=useState("");
const imageRequest=useRef(0); const [imageProcessing,setImageProcessing]=useState(false); const galleryRef=useRef(null);
const cameraRef=useRef(null);
useEffect(()=>{
  setNativeImageFile(null);
  setNativeImageError("");
  setImageProcessing(false); return ()=>{imageRequest.current++;}; },[open,product?.id]);
useEffect(()=>{
  if(!nativeImageFile){setNativePreview("");return;}
  const url=URL.createObjectURL(nativeImageFile);
  setNativePreview(url);
  return ()=>URL.revokeObjectURL(url);
},[nativeImageFile]);
async function chooseNativeImage(event){
  const file=event.target.files?.[0];
  event.target.value="";
  if(!file)return;
  const version=++imageRequest.current;
  setImageProcessing(true);
  setNativeImageError("");
  try{
    const result=await prepareProductImage(file);
    if(version!==imageRequest.current)return;
    setNativeImageFile(result.blob);
  }catch{
    if(version===imageRequest.current)
      setNativeImageError("تعذر تجهيز الصورة. جرّب صورة أخرى.");
  }finally{
    if(version===imageRequest.current)setImageProcessing(false);
  }
}
  const [rendered, setRendered] = useState(open);
  const [sheetVisible, setSheetVisible] = useState(false);
  const contentRef = useRef(null);
  const advancedRef = useRef(null);
  const [viewportHeight, setViewportHeight] = useState(null);


  // VISUAL VIEWPORT TRACKING
  useEffect(() => {
    if (!open) return;

    const viewport = window.visualViewport;

    function syncViewport() {
      setViewportHeight(
        viewport?.height || window.innerHeight
      );
    }

    syncViewport();

    viewport?.addEventListener("resize", syncViewport);
    viewport?.addEventListener("scroll", syncViewport);
    window.addEventListener("resize", syncViewport);

    return () => {
      viewport?.removeEventListener("resize", syncViewport);
      viewport?.removeEventListener("scroll", syncViewport);
      window.removeEventListener("resize", syncViewport);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setRendered(true);

      const frame = requestAnimationFrame(() => {
        setSheetVisible(true);
      });

      return () => cancelAnimationFrame(frame);
    }

    setSheetVisible(false);

    const timer = window.setTimeout(() => {
      setRendered(false);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [open]);

  const editing = Boolean(product?.id);

  useEffect(() => {
    if (!open) return;

    setForm(
      product
        ? {
            ...EMPTY_PRODUCT,
            ...product,
            name: {
              ...EMPTY_PRODUCT.name,
              ...(product.name || {}),
            },
            description: {
              ...EMPTY_PRODUCT.description,
              ...(product.description || {}),
            },
          }
        : EMPTY_PRODUCT
    );

    setAdvancedOpen(false);
    setValidationError(null);
    setLanguage("ar");
  }, [product, open]);

  useEffect(() => {
    if (!open) return;
    onDraftChange?.(form);
  }, [form, open, onDraftChange]);

  useEffect(() => {
    if (!open) return;

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = oldOverflow;
    };
  }, [open]);


  // EDITOR OPEN SCROLL RESET
  useEffect(() => {
    if (!open) return;

    const firstFrame = requestAnimationFrame(() => {
      const secondFrame = requestAnimationFrame(() => {
        if (contentRef.current) {
          contentRef.current.scrollTo({
            top: 0,
            behavior: "auto",
          });
        }
      });

      return () => cancelAnimationFrame(secondFrame);
    });

    return () => cancelAnimationFrame(firstFrame);
  }, [open, product?.id]);
  if (!rendered) return null;

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function setLocalized(field, lang, value) {
    setForm((prev) => ({
      ...prev,
      [field]: {
        ...prev[field],
        [lang]: value,
      },
    }));
  }

  async function submit(event) {
    event.preventDefault();
    if (saving || imageSaving || imageProcessing || submitLock.current) return;
    if (!form.name.ar.trim()) {
      setValidationError({ field: "name", message: "اكتب اسم المنتج." });
      nameInputRef.current?.focus();
      return;
    }
    const price = Number(form.price);
    if (String(form.price ?? "").trim() === "" || !Number.isFinite(price) || price < 0) {
      setValidationError({ field: "price", message: "أدخل سعر صحيح." });
      priceInputRef.current?.focus();
      return;
    }
    setValidationError(null);
    submitLock.current = true;
    try {
            setImageSaving(true);
      let payload = form;
      if (nativeImageFile) {
        if (nativeImageFile.type !== "image/webp" ||
            nativeImageFile.size > 80 * 1024 ||
            nativeImageFile.size === 0) {
          throw new Error("INVALID_IMAGE");
        }
        const imageUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("IMAGE_READ_FAILED"));
          reader.onabort = () => reject(new Error("IMAGE_READ_ABORTED"));
          reader.readAsDataURL(nativeImageFile);
        });
        payload = { ...form, imageUrl };
      }
      const result = await onSave(payload);
      if (result?.committed !== true) throw new Error("SAVE_NOT_CONFIRMED");

    } catch (error) {
      setValidationError({ field: "general", message: "تعذر حفظ المنتج. حاول مرة أخرى." });
    } finally {
      submitLock.current = false; setImageSaving(false);
    }
  }

  return (
    <div
      className={`fixed inset-0 z-[120] flex items-center justify-center p-3 transition-all duration-200 ease-out sm:p-5 ${
        sheetVisible
          ? "bg-black/40 opacity-100 backdrop-blur-[1.5px]"
          : "bg-black/0 opacity-0 backdrop-blur-0"
      }`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving && !imageSaving) onClose();
      }}
    >
      <form
        onSubmit={submit}
        dir="rtl"
      className={`mp-editor-dialog flex max-h-[calc(var(--editor-vh,100dvh)-32px)] w-full flex-col overflow-hidden rounded-[24px] border border-white/70 bg-[#f8f5ef] shadow-[0_22px_70px_rgba(0,0,0,0.24)] transition-all duration-200 ease-out sm:max-h-[76dvh] sm:max-w-[510px] ${
        sheetVisible
          ? "translate-y-0 scale-100 opacity-100"
          : "translate-y-1.5 scale-[0.995] opacity-0"
      }`}
    >
        <div className="mp-dialog-header shrink-0 border-b border-black/5 bg-[#f6f3ed]/95 px-4 pb-2.5 pt-2 backdrop-blur">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15 sm:hidden" />

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-black tracking-[0.18em] text-[#a47a2c]">
                PRODUCT
              </p>
              <h2 className="text-[19px] font-black leading-tight text-[#171717]">
                {editing ? "تعديل المنتج" : "إضافة منتج"}
              </h2>
              <p className="mt-1 text-[11px] font-medium leading-4 text-black/45">
                التغييرات تظهر مباشرة على الكرت قبل الحفظ.
              </p>
            </div>

            <button
              type="button"
              disabled={saving || imageSaving}
              onClick={onClose}
              className="grid h-10 w-10 place-items-center rounded-full border border-black/5 bg-white/80 text-black/55 transition duration-150 hover:bg-white active:scale-95"
              aria-label="إغلاق"
            >
              <FaTimes />
            </button>
          </div>
        </div>

        <div ref={contentRef}
        className="mp-editor-content flex-1 space-y-3.5 overflow-y-auto overscroll-contain px-4 py-3.5">
          {/* IMAGE */}
<div className="space-y-2">
  <div className="flex items-center justify-between">
    <span className="text-sm font-bold">صورة المنتج</span>
    {(imageProcessing || nativeImageFile || form.imageUrl) && <button type="button" disabled={saving || imageSaving} className="min-h-[44px] px-2 text-sm" onClick={()=>{imageRequest.current++;setImageProcessing(false);setNativeImageError("");setNativeImageFile(null);setField("imageUrl","");}}>إزالة الصورة</button>}
  </div>
  <div className="mp-editor-image-select grid min-h-[140px] place-items-center overflow-hidden rounded-2xl border p-3">
    {nativePreview || form.imageUrl ? <img src={nativePreview || form.imageUrl} alt="معاينة المنتج" className="max-h-[180px] w-full object-contain"/> : <div className="grid place-items-center gap-2"><FaImage size={30}/><span className="text-sm">أضف صورة المنتج</span></div>}
  </div>
  <div className="grid grid-cols-2 gap-2">
    <button type="button" disabled={saving || imageSaving} onClick={()=>cameraRef.current?.click()} className="mp-editor-image-select flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-2 text-sm font-bold"><FaCamera aria-hidden="true"/> تصوير</button>
    <button type="button" disabled={saving || imageSaving} onClick={()=>galleryRef.current?.click()} className="mp-editor-image-select flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-2 text-sm font-bold"><FaImages aria-hidden="true"/> صور الهاتف</button>
  </div>
  <input ref={galleryRef} type="file" accept="image/*" hidden onChange={chooseNativeImage}/>
  <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={chooseNativeImage}/>
  {imageProcessing && <p role="status" className="text-sm">جاري تجهيز الصورة...</p>}{nativeImageError && <p role="alert" className="mp-editor-error">{nativeImageError}</p>}
  {!imageProcessing && nativeImageFile && <p role="status" className="text-xs">الصورة جاهزة للحفظ</p>}
</div>
          {/* CORE FIELDS */}
          {validationError && <div id="mp-editor-validation" className="mp-editor-error" role="alert">{validationError.message}</div>}
          <label className="block">
            <span className="mb-1.5 block text-xs font-black text-[#4a4338]">
              اسم المنتج
            </span>
            <input
              ref={nameInputRef}
               aria-invalid={validationError?.field === "name"}
               aria-describedby={validationError?.field === "name" ? "mp-editor-validation" : undefined}
               value={form.name.ar}
              onChange={(event) =>
                setLocalized("name", "ar", event.target.value)
              }
              placeholder="مثال: كريم تصفيف مطفي"
              className="min-h-[50px] w-full rounded-xl border border-black/10 bg-white px-3 text-base font-bold text-[#171717] placeholder:text-black/30 outline-none transition focus:border-[#c8a24e] focus:ring-2 focus:ring-[#c8a24e]/10"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className="mb-1.5 block text-xs font-black text-[#4a4338]">
                السعر ₪
              </span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                ref={priceInputRef}
                 aria-invalid={validationError?.field === "price"}
                 aria-describedby={validationError?.field === "price" ? "mp-editor-validation" : undefined}
                 value={form.price}
                onChange={(event) => setField("price", event.target.value)}
                placeholder="0"
                className="mp-editor-price min-h-[50px] w-full rounded-xl border border-black/10 bg-white px-3 text-base font-black text-[#171717] placeholder:text-black/30 outline-none transition focus:border-[#c8a24e] focus:ring-2 focus:ring-[#c8a24e]/10"
              />
            </label>

            <label>
              <span className="mb-1.5 block text-xs font-black text-[#4a4338]">
                التصنيف
              </span>
              <select
                value={form.category}
                onChange={(event) => setField("category", event.target.value)}
                className="min-h-[50px] w-full rounded-xl border border-black/10 bg-white px-3 text-sm font-bold text-[#171717] outline-none transition focus:border-[#c8a24e] focus:ring-2 focus:ring-[#c8a24e]/10"
              >
                {CATEGORIES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-black text-[#4a4338]">
              وصف قصير
            </span>
            <textarea
              rows="3"
              value={form.description.ar}
              onChange={(event) =>
                setLocalized("description", "ar", event.target.value)
              }
              placeholder="شو بميز المنتج؟"
              className="w-full rounded-xl border border-black/10 bg-white p-3 text-sm leading-6 text-[#171717] placeholder:text-black/30 outline-none transition focus:border-[#c8a24e] focus:ring-2 focus:ring-[#c8a24e]/10"
            />
          </label>

          {/* QUICK FLAGS */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setField("inStock", !form.inStock)}
              className={`min-h-[50px] rounded-xl border px-3 text-sm font-black transition active:scale-[0.98] ${
                form.inStock
                  ? "border-emerald-700/15 bg-emerald-50 text-emerald-800"
                  : "border-black/10 bg-[#eeeae2] text-[#403a31]"
              }`}
            >
              {form.inStock ? "✓ متوفر" : "نفد من المخزون"}
            </button>

            <button
              type="button"
              onClick={() => setField("featured", !form.featured)}
              className={`min-h-[50px] rounded-xl border px-3 text-sm font-black transition active:scale-[0.98] ${
                form.featured
                  ? "border-[#c49a3a]/45 bg-[#f3dfad] text-[#5f4315] shadow-[inset_0_0_0_1px_rgba(196,154,58,0.08)]"
                  : "border-black/10 bg-[#eeeae2] text-[#403a31]"
              }`}
            >
              {form.featured ? "★ مميز" : "☆ عادي"}
            </button>
          </div>

          {/* ADVANCED */}
          <button
            type="button"
            onClick={() => { const next = !advancedOpen; setAdvancedOpen(next); if (next) { setTimeout(() => advancedRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 80); } }}
            className={`flex min-h-[48px] w-full items-center justify-between rounded-xl border px-3 text-sm font-black transition ${advancedOpen ? "border-[#c8a24e]/30 bg-[#f7edcf] text-[#5f4315]" : "border-black/8 bg-white text-black/60"}`}
          >
            <span>{advancedOpen ? "إخفاء التفاصيل" : "تفاصيل إضافية"}</span>
            <FaChevronDown
              className={`transition ${
                advancedOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {advancedOpen && (
            <div ref={advancedRef} className="space-y-4 rounded-2xl border border-[#c8a24e]/20 bg-white p-3 shadow-sm">
              <label className="block">
                <span className="mb-1 block text-xs font-black text-[#5b5245]">
                  الماركة
                </span>
                <input
                  value={form.brand}
                  onChange={(event) => setField("brand", event.target.value)}
                  className="min-h-[46px] w-full rounded-xl border border-black/10 bg-[#fbfaf7] px-3 font-bold text-[#171717] placeholder:text-black/30 outline-none transition focus:border-[#c8a24e] focus:ring-2 focus:ring-[#c8a24e]/10"
                />
              </label>

              <div>
                <p className="mb-2 text-xs font-black text-[#5b5245]">
                  الترجمات
                </p>

                <div className="mb-3 grid grid-cols-3 gap-2">
                  {[
                    ["ar", "العربية"],
                    ["he", "עברית"],
                    ["en", "English"],
                  ].map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setLanguage(value)}
                      className={`min-h-[42px] rounded-lg text-xs font-black ${
                        language === value
                          ? "bg-[#171717] text-[#e5c474]"
                          : "bg-black/5 text-black/50"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {language !== "ar" && (
                  <div className="space-y-3">
                    <input
                      value={form.name[language]}
                      onChange={(event) =>
                        setLocalized("name", language, event.target.value)
                      }
                      placeholder="اسم المنتج"
                      className="min-h-[46px] w-full rounded-xl border border-black/10 bg-[#fbfaf7] px-3 font-bold text-[#171717] placeholder:text-black/30 outline-none transition focus:border-[#c8a24e] focus:ring-2 focus:ring-[#c8a24e]/10"
                    />

                    <textarea
                      rows="2"
                      value={form.description[language]}
                      onChange={(event) =>
                        setLocalized(
                          "description",
                          language,
                          event.target.value
                        )
                      }
                      placeholder="الوصف"
                      className="w-full rounded-xl border border-black/10 bg-[#fbfaf7] p-3 text-[#171717] placeholder:text-black/30 outline-none transition focus:border-[#c8a24e] focus:ring-2 focus:ring-[#c8a24e]/10"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        <div className="mp-dialog-footer shrink-0 border-t border-black/5 bg-[#f8f5ef]/96 px-4 pb-[calc(10px+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur">
          <button
            type="submit"
            disabled={saving || imageSaving || imageProcessing}
            className="mp-dialog-primary min-h-[52px] w-full rounded-[15px] bg-[#171817] px-5 text-[15px] font-black text-[#ebcc82] shadow-[0_8px_20px_rgba(0,0,0,0.15)] transition duration-150 active:scale-[0.992] disabled:opacity-45"
          >
            {(saving || imageSaving)
              ? "جاري الحفظ..."
              : editing
                ? "حفظ التعديلات"
                : "إضافة المنتج"}
          </button>
        </div>
      </form>
    </div>
  );
}
