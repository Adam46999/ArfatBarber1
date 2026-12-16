const LANGUAGES=["ar","he","en"];
const entry=(id,ar,he,en,order,visible=true)=>({id,names:{ar,he,en},order,visible});
export function initialCategories(){return [entry("hair_care","\u0627\u0644\u0639\u0646\u0627\u064a\u0629 \u0628\u0627\u0644\u0634\u0639\u0631","\u05d8\u05d9\u05e4\u05d5\u05d7 \u05e9\u05d9\u05e2\u05e8","Hair Care",0),entry("beard_care","\u0627\u0644\u0639\u0646\u0627\u064a\u0629 \u0628\u0627\u0644\u0644\u062d\u064a\u0629","\u05d8\u05d9\u05e4\u05d5\u05d7 \u05d6\u05e7\u05df","Beard Care",1),entry("styling","\u0627\u0644\u062a\u0635\u0641\u064a\u0641","\u05e2\u05d9\u05e6\u05d5\u05d1","Styling",2),entry("tools","\u0623\u062f\u0648\u0627\u062a","\u05db\u05dc\u05d9\u05dd","Tools",3,false),entry("bundles","\u0628\u0627\u0642\u0627\u062a","\u05de\u05d0\u05e8\u05d6\u05d9\u05dd","Bundles",4,false)];}
export function normalizeCategoryName(value){return typeof value==="string"?value.normalize("NFKC").trim().replace(/\s+/gu," "):"";}
const comparable=value=>normalizeCategoryName(value).toLowerCase();
function validateNames(names,list,ignoreId){const cleaned=Object.fromEntries(LANGUAGES.map(lang=>[lang,normalizeCategoryName(names?.[lang])]));if(!Object.values(cleaned).some(Boolean))throw new Error("EMPTY_NAME");for(const lang of LANGUAGES){const name=cleaned[lang];if([...name].length>60)throw new Error("NAME_TOO_LONG");if(/[\p{Cc}\p{Cf}]/u.test(name))throw new Error("INVALID_NAME");if(name&&list.some(c=>c.id!==ignoreId&&comparable(c.names[lang])===comparable(name)))throw new Error("DUPLICATE_NAME");}return cleaned;}
export function categoryLabel(category,lang="ar"){return category?.names?.[lang]||category?.names?.ar||category?.names?.he||category?.names?.en||category?.id||"";}
export function createCategory(list,id,names){if(typeof id!=="string"||!/^cat_[a-z0-9_-]{8,64}$/.test(id))throw new Error("INVALID_ID");if(list.some(c=>c.id===id))throw new Error("DUPLICATE_ID");const cleaned=validateNames(names,list);const order=Math.max(-1,...list.map(c=>c.order))+1;return [...list,{id,names:cleaned,order,visible:true}];}
export function renameCategory(list,id,names){if(!list.some(c=>c.id===id))throw new Error("NOT_FOUND");const cleaned=validateNames(names,list,id);return list.map(c=>c.id===id?{...c,names:cleaned}:c);}
export function setCategoryVisibility(list,id,visible){if(!list.some(c=>c.id===id))throw new Error("NOT_FOUND");if(typeof visible!=="boolean")throw new Error("INVALID_VISIBILITY");return list.map(c=>c.id===id?{...c,visible}:c);}
export function reorderCategories(list,ids){if(!Array.isArray(ids)||ids.length!==list.length||new Set(ids).size!==list.length||ids.some(id=>!list.some(c=>c.id===id)))throw new Error("INVALID_ORDER");return ids.map((id,order)=>({...list.find(c=>c.id===id),order}));}
export function visibleCategories(list){return list.filter(c=>c.visible).sort((a,b)=>a.order-b.order||a.id.localeCompare(b.id));}
export function categoryUsage(products,id){return products.filter(p=>p.category===id).length;}
export function safeSelectedCategory(list,id){return id==="all"||list.some(c=>c.id===id&&c.visible)?id:"all";}

// CATEGORY_V43_START
export function validateCategoryRegistry(list){
if(!Array.isArray(list)||list.length>100)throw new Error("INVALID_REGISTRY");
const ids=new Set();const orders=new Set();
for(const c of list){
if(!c||typeof c!=="object"||Array.isArray(c))throw new Error("INVALID_ENTRY");
if(typeof c.id!=="string"||(!["hair_care","beard_care","styling","tools","bundles"].includes(c.id)&&!/^cat_[a-z0-9_-]{8,64}$/.test(c.id)))throw new Error("INVALID_ID");
if(ids.has(c.id))throw new Error("DUPLICATE_ID");ids.add(c.id);
if(typeof c.visible!=="boolean")throw new Error("INVALID_VISIBILITY");
if(!Number.isSafeInteger(c.order)||c.order<0||orders.has(c.order))throw new Error("INVALID_ORDER");orders.add(c.order);
if(!c.names||typeof c.names!=="object"||Array.isArray(c.names)||LANGUAGES.some(l=>typeof c.names[l]!=="string"))throw new Error("INVALID_NAMES");
validateNames(c.names,list,c.id);
}return true;}
export function customerCategoryFilters(list,products){return visibleCategories(list).filter(c=>products.some(p=>p.active!==false&&p.category===c.id));}
export function resolveCustomerFilter(list,products,id){return id==="all"||customerCategoryFilters(list,products).some(c=>c.id===id)?id:"all";}
export function filterCategoryProducts(products,id="all"){return products.filter(p=>p.active!==false&&(id==="all"||p.category===id));}
export function categoryProductCounts(list,products){return list.map(c=>({id:c.id,total:products.filter(p=>p.category===c.id).length,active:products.filter(p=>p.category===c.id&&p.active!==false).length}));}
export function unknownCategoryProducts(list,products){const ids=new Set(list.map(c=>c.id));return products.filter(p=>!ids.has(p.category));}
// CATEGORY_V43_END
