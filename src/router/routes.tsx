import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter } from "react-router-dom";

// Layouts and Protected Route stay static to prevent layout flickering.
import MainLayout from "../layout/MainLayout";
import DashboardLayout from "../layout/DashboardLayout";
import ProtectedRoute from "./ProtectedRoute";
import HomeLoading from "@/components/ui/Loadings/HomeLoading";

/* Public pages (unchanged) */
const Home = lazy(() => import("../pages/HomePage/Home"));
const About = lazy(() => import("../pages/AboutPage/About"));
const Service = lazy(() => import("../pages/ServicePage/Service"));
const Blogs = lazy(() => import("../pages/BlogsPage/Blogs"));
const Blog = lazy(() => import("../pages/BlogsPage/Blog"));
const NewsUpdate = lazy(() => import("../pages/NewsUpdates/NewsUpdatePage"));
const NewsDetail = lazy(() => import("../pages/NewsUpdates/News"));
const Contact = lazy(() => import("../pages/ContactPage/Contact"));
const Tools = lazy(() => import("../pages/ToolsPage/Tools"));

/*
 * Admin (src/dashboard) — lazy-loaded so TipTap etc. never enter the
 * public bundle. Each page is its own chunk.
 */
const AdminDashboard = lazy(() => import("@/dashboard/Dashboard"));
const BlogsManagement = lazy(() => import("@/dashboard/BlogsManagement"));
const BlogEditor = lazy(() => import("@/dashboard/BlogEditor"));
const NewsManagement = lazy(() => import("@/dashboard/NewsManagement"));
const NewsEditor = lazy(() => import("@/dashboard/NewsEditor"));
const AssociateManagement = lazy(
  () => import("@/dashboard/AssociateManagement"),
);
const Messages = lazy(() => import("@/dashboard/Messages"));
const Stats = lazy(() => import("@/dashboard/Stats"));

const AdminFallback = () => (
  <div className="font-bengali flex items-center justify-center py-20 font-semibold leading-[1.6] text-[#7a8499]">
    লোড হচ্ছে…
  </div>
);

const pub = (el: ReactNode) => (
  <Suspense fallback={<HomeLoading />}>{el}</Suspense>
);
const adm = (el: ReactNode) => (
  <Suspense fallback={<AdminFallback />}>{el}</Suspense>
);

export const routes = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { path: "/", element: pub(<Home />) },
      { path: "/about", element: pub(<About />) },
      { path: "/services", element: pub(<Service />) },
      { path: "/blogs", element: pub(<Blogs />) },
      { path: "/blogs/:id", element: pub(<Blog />) },
      { path: "/news", element: pub(<NewsUpdate />) },
      { path: "/news/:slug", element: pub(<NewsDetail />) },
      { path: "/contact", element: pub(<Contact />) },
      { path: "/tools", element: pub(<Tools />) },
    ],
  },
  {
    /* Light-theme Bangla admin — existing admin URL, src/dashboard */
    path: "/dashboard/secure/admin-panel",
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: adm(<AdminDashboard />) },
      { path: "blogs", element: adm(<BlogsManagement />) },
      { path: "blogs/new", element: adm(<BlogEditor />) },
      { path: "blogs/edit/:id", element: adm(<BlogEditor />) },
      { path: "news", element: adm(<NewsManagement />) },
      { path: "news/new", element: adm(<NewsEditor />) },
      { path: "news/edit/:id", element: adm(<NewsEditor />) },
      { path: "members", element: adm(<AssociateManagement />) },
      { path: "messages", element: adm(<Messages />) },
      { path: "stats", element: adm(<Stats />) },
    ],
  },
]);
