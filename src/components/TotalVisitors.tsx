import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { axiosPublic } from "@/utils/axiosInstance";

/*
 * TotalVisitors — updated to the new stats contract:
 *   POST /api/stats/visitors/view  (increment, once per browser)
 *   GET  /api/stats/visitors       (read count)
 * axios baseURL already ends with /api, so paths are relative.
 * The old single GET /stats/visitors?increment=… is gone.
 * localStorage flag is set BEFORE the POST so StrictMode double
 * effects cannot double-count. Count accepts { totalVisitors } |
 * { count } | { visitors }.
 */
const TotalVisitors = () => {
  const [visitors, setVisitors] = useState<number>(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchVisitors = async () => {
      try {
        let total: number | null = null;

        if (!localStorage.getItem("hasVisitedSite")) {
          localStorage.setItem("hasVisitedSite", "true");
          const { data } = await axiosPublic.post("/stats/visitors/view");
          const n = data?.totalVisitors ?? data?.count ?? data?.visitors ?? data?.total;
          total = typeof n === "number" ? n : null;
        }

        if (total === null) {
          const { data } = await axiosPublic.get("/stats/visitors");
          const n = data?.totalVisitors ?? data?.count ?? data?.visitors ?? data?.total;
          total = typeof n === "number" ? n : Number(n) || 0;
        }

        if (!cancelled) {
          setVisitors(total);
          setIsVisible(true);
        }
      } catch (error) {
        console.error("Failed to fetch visitors", error);
      }
    };

    void fetchVisitors();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className="flex cursor-default items-center gap-3 rounded-full border border-[#604B33]/20 bg-white/20 px-4 py-2 shadow-xl backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-2xl">
      <div className="rounded-full bg-[#604B33] p-1.5 text-white shadow-sm">
        <Users size={16} />
      </div>
      <div className="flex flex-col pr-1 leading-none">
        <span className="text-[10px] font-bold uppercase tracking-wider text-white">
          Total Visitors
        </span>
        <span className="text-base font-extrabold text-white">{visitors.toLocaleString()}</span>
      </div>
    </div>
  );
};

export default TotalVisitors;
