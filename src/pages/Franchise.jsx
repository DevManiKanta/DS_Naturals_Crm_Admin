
// import React, { useEffect, useMemo, useRef, useState } from "react";
// import { Download, Search as SearchIcon, RefreshCw, Eye } from "lucide-react";
// import api from "../api/axios"; // your axios instance (kept for auth cookies/headers etc)
// import toast, { Toaster } from "react-hot-toast";

// const API_BASE = "http://192.168.29.100:8000";
// const PRODUCTS_ENDPOINT_PATH = "/api/reports/products"; // matches the endpoint you provided
// const FULL_PRODUCTS_URL = `${API_BASE}${PRODUCTS_ENDPOINT_PATH}`;
// function formatCurrency(n) {
//   return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n);
// }
// function prettyDate(iso) {
//   if (!iso) return "-";
//   try {
//     return new Intl.DateTimeFormat("en-IN", { year: "numeric", month: "short", day: "numeric" }).format(new Date(iso));
//   } catch {
//     return iso;
//   }
// }

// // ----------------- Component -----------------
// export default function Franchise() {
//   // rows from API
//   const [rows, setRows] = useState([]);

//   // UI state
//   const [query, setQuery] = useState("");
//   const [category, setCategory] = useState("all");
//   const [location, setLocation] = useState("all");
//   const [dateFrom, setDateFrom] = useState("2025-10-01"); // default per your example
//   const [dateTo, setDateTo] = useState("2025-10-21");   // default per your example
//   const [sortBy, setSortBy] = useState("date_desc");

//   const [page, setPage] = useState(1);
//   const perPage = 8;
//   const [selected, setSelected] = useState(null);

//   // meta
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [categoriesList, setCategoriesList] = useState(["all"]);
//   const [locationsList, setLocationsList] = useState(["all"]);

//   // cancel controller ref
//   const abortRef = useRef(null);

//   // Map API record to UI row (matches payload in your message)
//   function mapApiRecordToRow(item) {
//     // sample fields: order_id, product, category, location, qty, revenue, stock, date
//     return {
//       id: item.order_id ?? item.id ?? "UNKNOWN",
//       productName: item.product ?? item.product_name ?? "-",
//       productCategory: item.category ?? "Unspecified",
//       location: item.location ?? "Unknown",
//       quantity: Number(item.qty ?? item.quantity ?? 0),
//       revenue: Number(item.revenue ?? 0),
//       stockRemaining: item.stock ?? item.stockRemaining ?? null,
//       createdAt: item.date ?? item.created_at ?? null,
//       __raw: item,
//     };
//   }

//   // Build params for API call
//   function buildParams() {
//     const params = {};
//     if (dateFrom) params.start_date = dateFrom;
//     if (dateTo) params.end_date = dateTo;
//     // NOTE: per your request, category filtering is client-side (we do not call ?category_id=)
//     return params;
//   }

//   // Fetch data from API (uses FULL_PRODUCTS_URL to avoid double base path)
//   async function fetchData() {
//     // cancel previous
//     if (abortRef.current) {
//       try { abortRef.current.abort(); } catch {}
//       abortRef.current = null;
//     }
//     const controller = new AbortController();
//     abortRef.current = controller;

//     setLoading(true);
//     setError(null);

//     try {
//       const params = buildParams();

//       // Use the full absolute URL to avoid double '/api' problems.
//       // If your axios instance's baseURL is already the API base, you can change to:
//       //   const resp = await api.get("/reports/products", { params, signal: controller.signal, timeout: 30000 });
//       const resp = await api.get(FULL_PRODUCTS_URL, {
//         params,
//         signal: controller.signal,
//         timeout: 30000,
//       });

//       if (!resp || !resp.data) {
//         throw new Error("Empty response from API");
//       }

//       const payload = resp.data;
//       // payload.data is expected array per your sample
//       const dataArray = Array.isArray(payload.data) ? payload.data : [];

//       const mapped = dataArray.map(mapApiRecordToRow);
//       setRows(mapped);

//       // derive categories and locations
//       const cats = ["all", ...Array.from(new Set(mapped.map((r) => r.productCategory || "Unspecified"))).sort()];
//       const locs = ["all", ...Array.from(new Set(mapped.map((r) => r.location || "Unknown"))).sort()];
//       setCategoriesList(cats);
//       setLocationsList(locs);

//       setLoading(false);
//       abortRef.current = null;

//       toast.success(`Fetched ${mapped.length} records`);
//       return { ok: true, mapped };
//     } catch (err) {
//       setLoading(false);
//       abortRef.current = null;

//       // axios / network errors - try to extract friendly message
//       const isAbort = err?.name === "AbortError" || err?.code === "ERR_CANCELED";
//       if (isAbort) {
//         // suppressed for cancelled requests
//         console.debug("fetchData cancelled");
//         return { ok: false, canceled: true };
//       }

//       // Try to parse axios-like error
//       const status = err?.response?.status;
//       const statusText = err?.response?.statusText;
//       const remoteMsg = err?.response?.data?.message || err?.response?.data || null;
//       const message = remoteMsg || (err && err.message) || "Failed to fetch data";

//       setError(message);

//       // Show different toast for 404 so it's clearer
//       if (status === 404) {
//         toast.error(`Data endpoint not found (404). Check API path or baseURL.`);
//       } else {
//         toast.error(message);
//       }

//       // Helpful console output for debugging
//       console.error("fetchData error:", {
//         message: err?.message,
//         status,
//         statusText,
//         remoteMsg,
//         stack: err?.stack,
//       });

//       return { ok: false, error: message, status };
//     }
//   }

//   // initial fetch and whenever date range changes (keeps behavior unchanged)
//   useEffect(() => {
//     if (!dateFrom || !dateTo) return;
//     setPage(1);
//     fetchData();
//     return () => {
//       if (abortRef.current) {
//         try { abortRef.current.abort(); } catch {}
//       }
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [dateFrom, dateTo]);

//   // Derived dropdown lists
//   const locations = useMemo(() => locationsList, [locationsList]);
//   const categories = useMemo(() => categoriesList, [categoriesList]);

//   // Client-side filtering / sorting / pagination
//   const filtered = useMemo(() => {
//     let out = rows.slice();
//     const q = query.trim().toLowerCase();
//     if (category && category !== "all") out = out.filter((r) => r.productCategory === category);
//     if (location && location !== "all") out = out.filter((r) => r.location === location);
//     if (dateFrom) out = out.filter((r) => r.createdAt && new Date(r.createdAt) >= new Date(dateFrom));
//     if (dateTo) out = out.filter((r) => r.createdAt && new Date(r.createdAt) <= new Date(dateTo + "T23:59:59"));
//     if (q) {
//       out = out.filter((r) => [r.id, r.productName, r.productCategory, r.location].join(" ").toLowerCase().includes(q));
//     }

//     switch (sortBy) {
//       case "date_desc":
//         out.sort((a, b) => +new Date(b.createdAt || 0) - +new Date(a.createdAt || 0));
//         break;
//       case "date_asc":
//         out.sort((a, b) => +new Date(a.createdAt || 0) - +new Date(b.createdAt || 0));
//         break;
//       case "revenue_desc":
//         out.sort((a, b) => b.revenue - a.revenue);
//         break;
//       case "revenue_asc":
//         out.sort((a, b) => a.revenue - b.revenue);
//         break;
//       default:
//         break;
//     }
//     return out;
//   }, [rows, query, category, location, dateFrom, dateTo, sortBy]);

//   const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
//   useEffect(() => {
//     if (page > totalPages) setPage(totalPages);
//   }, [totalPages, page]);

//   const pageItems = useMemo(() => {
//     const start = (page - 1) * perPage;
//     return filtered.slice(start, start + perPage);
//   }, [filtered, page]);

//   const totals = useMemo(() => {
//     const totalQty = filtered.reduce((s, r) => s + (Number(r.quantity) || 0), 0);
//     const totalRevenue = filtered.reduce((s, r) => s + (Number(r.revenue) || 0), 0);
//     const byCategory = filtered.reduce((acc, r) => {
//       acc[r.productCategory] = (acc[r.productCategory] || 0) + (Number(r.quantity) || 0);
//       return acc;
//     }, {});
//     return { totalQty, totalRevenue, byCategory };
//   }, [filtered]);

//   function resetFilters() {
//     setQuery("");
//     setCategory("all");
//     setLocation("all");
//     setDateFrom("2025-10-01");
//     setDateTo("2025-10-21");
//     setSortBy("date_desc");
//     setPage(1);
//     toast.success("Filters reset");
//   }

//   function exportCSV() {
//     try {
//       const headers = ["ID","Category","Product","Quantity","Revenue","Location","Created At","Stock Remaining"];
//       const rowsCsv = filtered.map(r => [
//         r.id, r.productCategory, r.productName, String(r.quantity), String((Number(r.revenue)||0).toFixed(2)), r.location, r.createdAt ?? "", r.stockRemaining ?? ""
//       ]);
//       const csv = [headers, ...rowsCsv].map(row => row.map(cell => `"${String(cell).replace(/"/g,'""')}"`).join(",")).join("\n");
//       const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
//       const url = URL.createObjectURL(blob);
//       const a = document.createElement('a'); a.href = url; a.download = `reports-${new Date().toISOString().slice(0,10)}.csv`; a.click(); URL.revokeObjectURL(url);
//       toast.success("Export started");
//     } catch (err) {
//       toast.error("Export failed");
//       console.error("exportCSV error:", err);
//     }
//   }

//   async function handleRefresh() {
//     if (!dateFrom || !dateTo) { toast.error("Please set date range before refreshing."); return; }
//     setPage(1);
//     await fetchData();
//   }

//   // ----------------- Render -----------------
//   return (
//     <div style={{ marginTop: 0, paddingTop: 0 }}>
//       <Toaster position="bottom-right" />

//       <header className="flex items-center justify-between mb-2">
//         <div>
//           <h1 className="text-2xl font-semibold text-slate-800">Reports</h1>
//         </div>
//         <div className="flex items-center gap-2">
//           <button onClick={() => { resetFilters(); }} className="px-3 py-2 border rounded hover:bg-slate-50 flex items-center gap-2" aria-label="Reset filters">
//             <RefreshCw className="w-4 h-4" />
//             Reset
//           </button>

//           <button onClick={exportCSV} className="px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 flex items-center gap-2" aria-label="Export CSV">
//             <Download className="w-4 h-4" />
//             Export CSV
//           </button>
//         </div>
//       </header>

//       <section className="bg-white border rounded-lg shadow-sm overflow-hidden">
//         <div className="px-4 py-3 border-b grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
//           <div className="flex items-center gap-2">
//             <div className="relative w-full max-w-md">
//               <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
//               <input
//                 value={query}
//                 onChange={e => { setQuery(e.target.value); setPage(1); }}
//                 placeholder="Search ID, product, location..."
//                 className="pl-10 pr-3 py-2 border rounded w-full"
//               />
//             </div>
//           </div>
//           <div style={{ width: "60%" }}>
//             <select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }} className="mt-1 w-full border rounded px-3 py-2">
//               {categories.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
//             </select>
//           </div>

//           <div className="flex items-center gap-2 justify-end">
//             <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }} className="mt-1 border rounded px-3 py-2" />
//             <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1); }} className="mt-1 border rounded px-3 py-2" />
//             <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="mt-1 border rounded px-3 py-2">
//               <option value="date_desc">Newest</option>
//               <option value="date_asc">Oldest</option>
//               <option value="revenue_desc">Revenue (high → low)</option>
//               <option value="revenue_asc">Revenue (low → high)</option>
//             </select>
//           </div>
//         </div>

//         <div className="block md:block">
//           <table className="w-full text-sm table-fixed border-collapse">
//             <thead className="bg-slate-50 sticky top-0 z-10">
//               <tr>
//                 <th className="text-left px-4 py-2 border-b">ID</th>
//                 <th className="text-left px-4 py-2 border-b">Product</th>
//                 <th className="text-left px-4 py-2 border-b">Category</th>
//                 <th className="text-right px-4 py-2 border-b">Qty</th>
//                 <th className="text-right px-4 py-2 border-b">Revenue</th>
//                 <th className="text-left px-4 py-2 border-b">Stock</th>
//                 <th className="text-left px-4 py-2 border-b">Date</th>
//                 <th className="text-right px-4 py-2 border-b">Actions</th>
//               </tr>
//             </thead>

//             <tbody>
//               {pageItems.map((r, idx) => (
//                 <tr key={r.id} className={`hover:bg-gray-50 ${idx % 2 === 0 ? "bg-white" : "bg-slate-50"} cursor-pointer`}>
//                   <td className="px-4 py-3 font-mono text-xs break-words">{r.id}</td>
//                   <td className="px-4 py-3 break-words">{r.productName}</td>
//                   <td className="px-4 py-3">{r.productCategory}</td>
//                   <td className="px-4 py-3 text-right">{r.quantity}</td>
//                   <td className="px-4 py-3 text-right font-medium">{formatCurrency(r.revenue)}</td>
//                   <td className="px-4 py-3">{r.stockRemaining ?? "—"}</td>
//                   <td className="px-4 py-3">{prettyDate(r.createdAt)}</td>
//                   <td className="px-4 py-3 text-right">
//                     <button onClick={() => setSelected(r)} className="inline-flex items-center gap-2 px-2 py-1 border rounded hover:bg-slate-100">
//                       <Eye className="w-4 h-4" /> View
//                     </button>
//                   </td>
//                 </tr>
//               ))}

//               {!loading && pageItems.length === 0 && (
//                 <tr>
//                   <td className="px-4 py-6 text-center text-slate-500" colSpan={8}>
//                     No records to display.
//                   </td>
//                 </tr>
//               )}

//               {loading && (
//                 <tr>
//                   <td className="px-4 py-6 text-center text-slate-500" colSpan={8}>
//                     Loading...
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>

//         <div className="md:hidden divide-y">
//           {pageItems.map(r => (
//             <div key={r.id} className="p-4">
//               <div className="flex items-start justify-between gap-3">
//                 <div>
//                   <div className="text-sm font-semibold">{r.productName}</div>
//                   <div className="text-xs text-slate-500">{r.productCategory}</div>
//                 </div>
//                 <div className="text-right">
//                   <div className="text-sm font-medium">{formatCurrency(r.revenue)}</div>
//                   <div className="text-xs text-slate-400">{r.quantity} units</div>
//                 </div>
//               </div>

//               <div className="mt-3 flex gap-2">
//                 <button onClick={() => setSelected(r)} className="flex-1 px-3 py-2 border rounded">View</button>
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="px-4 py-3 border-t flex items-center justify-between">
//           <div className="text-sm text-slate-600">Showing {filtered.length === 0 ? 0 : (page-1)*perPage+1}–{Math.min(filtered.length, page*perPage)} of {filtered.length}</div>
//           <div className="flex items-center gap-2">
//             <button onClick={() => setPage(1)} disabled={page===1} className="px-2 py-1 border rounded disabled:opacity-50">First</button>
//             <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} className="px-2 py-1 border rounded disabled:opacity-50">Prev</button>
//             <div className="px-3 py-1 border rounded">Page {page} / {totalPages}</div>
//             <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages} className="px-2 py-1 border rounded disabled:opacity-50">Next</button>
//             <button onClick={() => setPage(totalPages)} disabled={page===totalPages} className="px-2 py-1 border rounded disabled:opacity-50">Last</button>
//           </div>
//         </div>
//       </section>

//       {selected && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center">
//           <div className="absolute inset-0 bg-black/40" onClick={() => setSelected(null)} />
//           <div className="relative bg-white rounded-lg shadow-lg w-full max-w-xl mx-4">
//             <div className="flex items-start justify-between p-4 border-b">
//               <div>
//                 <div className="text-sm text-slate-500">Report</div>
//                 <div className="text-lg font-semibold">{selected.id} — {selected.productName}</div>
//                 <div className="text-xs text-slate-400">{selected.productCategory} • {selected.location} • {prettyDate(selected.createdAt)}</div>
//               </div>
//               <div className="flex items-center gap-2">
//                 <button onClick={() => setSelected(null)} className="px-3 py-1 border rounded">Close</button>
//               </div>
//             </div>

//             <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <div className="text-sm text-slate-500">Sales details</div>
//                 <div className="mt-2 text-sm"><strong>Quantity:</strong> {selected.quantity}</div>
//                 <div className="mt-1 text-sm"><strong>Revenue:</strong> {formatCurrency(selected.revenue)}</div>
//                 <div className="mt-1 text-sm"><strong>Location:</strong> {selected.location}</div>
//                 <div className="mt-1 text-sm"><strong>Stock remaining:</strong> {selected.stockRemaining ?? '—'}</div>
//               </div>
//             </div>
//             <div className="p-4 border-t text-right">
//               <button onClick={() => setSelected(null)} className="px-4 py-2 border rounded">Close</button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// Franchise.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Download, Search as SearchIcon, RefreshCw, Eye } from "lucide-react";
import api from "../api/axios"; // your axios instance (kept for auth cookies/headers etc)
import toast, { Toaster } from "react-hot-toast";

const API_BASE = "http://192.168.29.100:8000";
const PRODUCTS_ENDPOINT_PATH = "/api/reports/products";
const FULL_PRODUCTS_URL = `${API_BASE}${PRODUCTS_ENDPOINT_PATH}`;

// ----------------- Utilities -----------------
function formatCurrency(n) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(n);
}
function prettyDate(iso) {
  if (!iso) return "-";
  try {
    return new Intl.DateTimeFormat("en-IN", { year: "numeric", month: "short", day: "numeric" }).format(new Date(iso));
  } catch {
    return iso;
  }
}

// ----------------- Component -----------------
export default function Franchise() {
  // rows from API
  const [rows, setRows] = useState([]);

  // UI state
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all"); // dropdown value (category name or numeric id as string)
  const [location, setLocation] = useState("all");
  const [dateFrom, setDateFrom] = useState("2025-10-01"); // default per your example
  const [dateTo, setDateTo] = useState("2025-10-21"); // default per your example
  const [sortBy, setSortBy] = useState("date_desc");

  const [page, setPage] = useState(1);
  const perPage = 8;
  const [selected, setSelected] = useState(null);

  // meta
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [categoriesList, setCategoriesList] = useState(["all"]);
  const [locationsList, setLocationsList] = useState(["all"]);

  // cancel controller ref
  const abortRef = useRef(null);

  // Map API record to UI row (matches payload you provided)
  function mapApiRecordToRow(item) {
    // sample fields: order_id, product, category, location, qty, revenue, stock, date
    return {
      id: item.order_id ?? item.id ?? "UNKNOWN",
      productName: item.product ?? item.product_name ?? "-",
      productCategory: item.category ?? "Unspecified",
      location: item.location ?? "Unknown",
      quantity: Number(item.qty ?? item.quantity ?? 0),
      revenue: Number(item.revenue ?? 0),
      stockRemaining: item.stock ?? item.stockRemaining ?? null,
      createdAt: item.date ?? item.created_at ?? null,
      __raw: item,
    };
  }

  // Build params for API call (includes date and category when applicable)
  function buildParams() {
    const params = {};
    if (dateFrom) params.start_date = dateFrom;
    if (dateTo) params.end_date = dateTo;

    // Server-side category filter: if category !== 'all' include either category or category_id.
    // This tries both patterns so it works whether your backend expects a name or an id.
    if (category && category !== "all") {
      // if category looks numeric, pass category_id
      if (/^\d+$/.test(String(category))) {
        params.category_id = String(category);
      } else {
        // pass category name; backend may accept this
        params.category = String(category);
      }
    }
    return params;
  }

  // Fetch data from API (date + optional category)
  async function fetchData() {
    // cancel previous
    if (abortRef.current) {
      try { abortRef.current.abort(); } catch {}
      abortRef.current = null;
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const params = buildParams();

      // Example URL produced:
      // http://192.168.29.100:8000/api/reports/products?start_date=2025-10-01&end_date=2025-10-21
      // Or with category:
      // http://192.168.29.100:8000/api/reports/products?start_date=...&end_date=...&category=cHECK_cATEGORY
      // Or with category_id:
      // http://192.168.29.100:8000/api/reports/products?category_id=51
      //
      // We use the absolute FULL_PRODUCTS_URL to avoid accidental double '/api/api/...' issues.
      const resp = await api.get(FULL_PRODUCTS_URL, {
        params,
        signal: controller.signal,
        timeout: 30000,
      });

      if (!resp || !resp.data) {
        throw new Error("Empty response from API");
      }

      const payload = resp.data;
      const dataArray = Array.isArray(payload.data) ? payload.data : [];

      const mapped = dataArray.map(mapApiRecordToRow);
      setRows(mapped);

      // derive categories and locations from server response (keeps UI behavior same)
      const cats = ["all", ...Array.from(new Set(mapped.map((r) => r.productCategory || "Unspecified"))).sort()];
      const locs = ["all", ...Array.from(new Set(mapped.map((r) => r.location || "Unknown"))).sort()];
      setCategoriesList(cats);
      setLocationsList(locs);

      setLoading(false);
      abortRef.current = null;

      toast.success(`Fetched ${mapped.length} records`);
      return { ok: true, mapped };
    } catch (err) {
      setLoading(false);
      abortRef.current = null;

      const isAbort = err?.name === "AbortError" || err?.code === "ERR_CANCELED";
      if (isAbort) {
        console.debug("fetchData cancelled");
        return { ok: false, canceled: true };
      }

      const status = err?.response?.status;
      const remoteMsg = err?.response?.data?.message || err?.response?.data || null;
      const message = remoteMsg || (err && err.message) || "Failed to fetch data";

      setError(message);

      if (status === 404) {
        toast.error("Data endpoint not found (404). Check API path or baseURL.");
      } else {
        toast.error(message);
      }

      console.error("fetchData error:", { message: err?.message, status, remoteMsg, stack: err?.stack });
      return { ok: false, error: message, status };
    }
  }

  // Initial fetch AND when date range OR category changes (we now trigger server call for both)
  useEffect(() => {
    if (!dateFrom || !dateTo) return;
    setPage(1);
    fetchData();
    return () => {
      if (abortRef.current) {
        try { abortRef.current.abort(); } catch {}
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateFrom, dateTo, category]);

  // Derived dropdown lists
  const locations = useMemo(() => locationsList, [locationsList]);
  const categories = useMemo(() => categoriesList, [categoriesList]);

  // Client-side filtering / sorting / pagination (unchanged)
  const filtered = useMemo(() => {
    let out = rows.slice();
    const q = query.trim().toLowerCase();
    if (category && category !== "all") out = out.filter((r) => r.productCategory === category);
    if (location && location !== "all") out = out.filter((r) => r.location === location);
    if (dateFrom) out = out.filter((r) => r.createdAt && new Date(r.createdAt) >= new Date(dateFrom));
    if (dateTo) out = out.filter((r) => r.createdAt && new Date(r.createdAt) <= new Date(dateTo + "T23:59:59"));
    if (q) {
      out = out.filter((r) => [r.id, r.productName, r.productCategory, r.location].join(" ").toLowerCase().includes(q));
    }

    switch (sortBy) {
      case "date_desc":
        out.sort((a, b) => +new Date(b.createdAt || 0) - +new Date(a.createdAt || 0));
        break;
      case "date_asc":
        out.sort((a, b) => +new Date(a.createdAt || 0) - +new Date(b.createdAt || 0));
        break;
      case "revenue_desc":
        out.sort((a, b) => b.revenue - a.revenue);
        break;
      case "revenue_asc":
        out.sort((a, b) => a.revenue - b.revenue);
        break;
      default:
        break;
    }
    return out;
  }, [rows, query, category, location, dateFrom, dateTo, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  const pageItems = useMemo(() => {
    const start = (page - 1) * perPage;
    return filtered.slice(start, start + perPage);
  }, [filtered, page]);

  const totals = useMemo(() => {
    const totalQty = filtered.reduce((s, r) => s + (Number(r.quantity) || 0), 0);
    const totalRevenue = filtered.reduce((s, r) => s + (Number(r.revenue) || 0), 0);
    const byCategory = filtered.reduce((acc, r) => {
      acc[r.productCategory] = (acc[r.productCategory] || 0) + (Number(r.quantity) || 0);
      return acc;
    }, {});
    return { totalQty, totalRevenue, byCategory };
  }, [filtered]);

  function resetFilters() {
    setQuery("");
    setCategory("all");
    setLocation("all");
    setDateFrom("2025-10-01");
    setDateTo("2025-10-21");
    setSortBy("date_desc");
    setPage(1);
    toast.success("Filters reset");
  }

  function exportCSV() {
    try {
      const headers = ["ID", "Category", "Product", "Quantity", "Revenue", "Location", "Created At", "Stock Remaining"];
      const rowsCsv = filtered.map((r) => [
        r.id,
        r.productCategory,
        r.productName,
        String(r.quantity),
        String((Number(r.revenue) || 0).toFixed(2)),
        r.location,
        r.createdAt ?? "",
        r.stockRemaining ?? "",
      ]);
      const csv = [headers, ...rowsCsv]
        .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
        .join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `reports-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Export started");
    } catch (err) {
      toast.error("Export failed");
      console.error("exportCSV error:", err);
    }
  }

  async function handleRefresh() {
    if (!dateFrom || !dateTo) {
      toast.error("Please set date range before refreshing.");
      return;
    }
    setPage(1);
    await fetchData();
  }

  // ----------------- Render -----------------
  return (
    <div style={{ marginTop: 0, paddingTop: 0 }}>
      <Toaster position="bottom-right" />

      <header className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">Reports</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              resetFilters();
            }}
            className="px-3 py-2 border rounded hover:bg-slate-50 flex items-center gap-2"
            aria-label="Reset filters"
          >
            <RefreshCw className="w-4 h-4" />
            Reset
          </button>

          <button
            onClick={exportCSV}
            className="px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 flex items-center gap-2"
            aria-label="Export CSV"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </header>

      <section className="bg-white border rounded-lg shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
          <div className="flex items-center gap-2">
            <div className="relative w-full max-w-md">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search ID, product, location..."
                className="pl-10 pr-3 py-2 border rounded w-full"
              />
            </div>
          </div>
          <div style={{ width: "60%" }}>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
                // category change triggers server fetch via useEffect dependency
              }}
              className="mt-1 w-full border rounded px-3 py-2"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === "all" ? "All Categories" : c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 justify-end">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              className="mt-1 border rounded px-3 py-2"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(1);
              }}
              className="mt-1 border rounded px-3 py-2"
            />
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="mt-1 border rounded px-3 py-2">
              <option value="date_desc">Newest</option>
              <option value="date_asc">Oldest</option>
              <option value="revenue_desc">Revenue (high → low)</option>
              <option value="revenue_asc">Revenue (low → high)</option>
            </select>
          </div>
        </div>

        <div className="block md:block">
          <table className="w-full text-sm table-fixed border-collapse">
            <thead className="bg-slate-50 sticky top-0 z-10">
              <tr>
                <th className="text-left px-4 py-2 border-b">ID</th>
                <th className="text-left px-4 py-2 border-b">Product</th>
                <th className="text-left px-4 py-2 border-b">Category</th>
                <th className="text-right px-4 py-2 border-b">Qty</th>
                <th className="text-right px-4 py-2 border-b">Revenue</th>
                <th className="text-left px-4 py-2 border-b">Stock</th>
                <th className="text-left px-4 py-2 border-b">Date</th>
                <th className="text-right px-4 py-2 border-b">Actions</th>
              </tr>
            </thead>

            <tbody>
              {pageItems.map((r, idx) => (
                <tr key={r.id} className={`hover:bg-gray-50 ${idx % 2 === 0 ? "bg-white" : "bg-slate-50"} cursor-pointer`}>
                  <td className="px-4 py-3 font-mono text-xs break-words">{r.id}</td>
                  <td className="px-4 py-3 break-words">{r.productName}</td>
                  <td className="px-4 py-3">{r.productCategory}</td>
                  <td className="px-4 py-3 text-right">{r.quantity}</td>
                  <td className="px-4 py-3 text-right font-medium">{formatCurrency(r.revenue)}</td>
                  <td className="px-4 py-3">{r.stockRemaining ?? "—"}</td>
                  <td className="px-4 py-3">{prettyDate(r.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setSelected(r)} className="inline-flex items-center gap-2 px-2 py-1 border rounded hover:bg-slate-100">
                      <Eye className="w-4 h-4" /> View
                    </button>
                  </td>
                </tr>
              ))}

              {!loading && pageItems.length === 0 && (
                <tr>
                  <td className="px-4 py-6 text-center text-slate-500" colSpan={8}>
                    No records to display.
                  </td>
                </tr>
              )}

              {loading && (
                <tr>
                  <td className="px-4 py-6 text-center text-slate-500" colSpan={8}>
                    Loading...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="md:hidden divide-y">
          {pageItems.map((r) => (
            <div key={r.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold">{r.productName}</div>
                  <div className="text-xs text-slate-500">{r.productCategory}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">{formatCurrency(r.revenue)}</div>
                  <div className="text-xs text-slate-400">{r.quantity} units</div>
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                <button onClick={() => setSelected(r)} className="flex-1 px-3 py-2 border rounded">
                  View
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 py-3 border-t flex items-center justify-between">
          <div className="text-sm text-slate-600">
            Showing {filtered.length === 0 ? 0 : (page - 1) * perPage + 1}–{Math.min(filtered.length, page * perPage)} of {filtered.length}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage(1)} disabled={page === 1} className="px-2 py-1 border rounded disabled:opacity-50">
              First
            </button>
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-2 py-1 border rounded disabled:opacity-50">
              Prev
            </button>
            <div className="px-3 py-1 border rounded">Page {page} / {totalPages}</div>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-2 py-1 border rounded disabled:opacity-50">
              Next
            </button>
            <button onClick={() => setPage(totalPages)} disabled={page === totalPages} className="px-2 py-1 border rounded disabled:opacity-50">
              Last
            </button>
          </div>
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSelected(null)} />
          <div className="relative bg-white rounded-lg shadow-lg w-full max-w-xl mx-4">
            <div className="flex items-start justify-between p-4 border-b">
              <div>
                <div className="text-sm text-slate-500">Report</div>
                <div className="text-lg font-semibold">{selected.id} — {selected.productName}</div>
                <div className="text-xs text-slate-400">{selected.productCategory} • {selected.location} • {prettyDate(selected.createdAt)}</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setSelected(null)} className="px-3 py-1 border rounded">Close</button>
              </div>
            </div>

            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-slate-500">Sales details</div>
                <div className="mt-2 text-sm"><strong>Quantity:</strong> {selected.quantity}</div>
                <div className="mt-1 text-sm"><strong>Revenue:</strong> {formatCurrency(selected.revenue)}</div>
                <div className="mt-1 text-sm"><strong>Location:</strong> {selected.location}</div>
                <div className="mt-1 text-sm"><strong>Stock remaining:</strong> {selected.stockRemaining ?? "—"}</div>
              </div>
              {/* <div>
                <div className="text-sm text-slate-500">Raw data</div>
                <pre className="mt-2 text-xs bg-slate-50 p-2 rounded max-h-48 overflow-auto">{JSON.stringify(selected.__raw, null, 2)}</pre>
              </div> */}
            </div>
            <div className="p-4 border-t text-right">
              <button onClick={() => setSelected(null)} className="px-4 py-2 border rounded">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

