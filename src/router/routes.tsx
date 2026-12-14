import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter } from "react-router-dom";

// Layouts and Protected Route stay static to prevent layout flickering.
import MainLayout from "../layout/MainLayout";
import DashboardLayout from "../layout/DashboardLayout";
import DashboardLayoutV2 from "@/layout/DashboardLayoutV2";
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

/*
 * New admin (dashboard-v2) — lazy-loaded so TipTap etc. never enter the
 * public bundle. Each page is its own chunk.
 */
const AdminDashboard = lazy(() => import("@/dashboardV2/Dashboard"));
const BlogsManagement = lazy(() => import("@/dashboardV2/BlogsManagement"));
const BlogEditor = lazy(() => import("@/dashboardV2/BlogEditor"));
const NewsManagement = lazy(() => import("@/dashboardV2/NewsManagement"));
const NewsEditor = lazy(() => import("@/dashboardV2/NewsEditor"));
const AssociateManagement = lazy(() => import("@/dashboardV2/AssociateManagement"));
const Messages = lazy(() => import("@/dashboardV2/Messages"));
const Stats = lazy(() => import("@/dashboardV2/Stats"));

/* Old admin panel — kept as fallback, routes unchanged. */
const AddBlogs = lazy(() => import("../dashboard/AddBlogs"));
const ManageBlogs = lazy(() => import("@/dashboard/ManageBlogs"));
const EditBlogs = lazy(() => import("@/dashboard/EditBlogs"));
const CreateNews = lazy(() => import("@/dashboard/CreateNews"));
const ManageNews = lazy(() => import("@/dashboard/ManageNews"));
const EditNews = lazy(() => import("@/dashboard/EditNews"));
const AddAssociates = lazy(() => import("@/dashboard/AddAssociates"));
const ManageAssociates = lazy(() => import("@/dashboard/ManageAssociates"));
const EditAssociate = lazy(() => import("@/dashboard/EditAssociate"));

const AdminFallback = () => (
  <div className="font-bengali flex items-center justify-center py-20 font-semibold leading-[1.6] text-[#7a8499]">
    লোড হচ্ছে…
  </div>
);

const pub = (el: ReactNode) => <Suspense fallback={<HomeLoading />}>{el}</Suspense>;
const adm = (el: ReactNode) => <Suspense fallback={<AdminFallback />}>{el}</Suspense>;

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
    ],
  },
  {
    /* New light-theme Bangla admin */
    path: "/dashboard-v2",
    element: (
      <ProtectedRoute>
        <DashboardLayoutV2 />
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
  {
    /* Old panel — fallback, do not remove yet */
    path: "/dashboard/secure/admin-panel",
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: adm(<AddBlogs />) },
      { path: "manage-blogs", element: adm(<ManageBlogs />) },
      { path: "manage-blogs/edit-blogs/:id", element: adm(<EditBlogs />) },
      { path: "create-news", element: adm(<CreateNews />) },
      { path: "manage-news", element: adm(<ManageNews />) },
      { path: "manage-news/edit-news/:id", element: adm(<EditNews />) },
      { path: "add-associates", element: adm(<AddAssociates />) },
      { path: "manage-associates", element: adm(<ManageAssociates />) },
      { path: "manage-associates/edit-associates/:_id", element: adm(<EditAssociate />) },
    ],
  },
]);
