import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";

// Public pages — eagerly loaded (users hit these first)
import Home       from "./pages/Home";
import About      from "./pages/About";
import Contact    from "./pages/Contact";
import Projects   from "./pages/Projects";
import Skills     from "./pages/Skills";
import Blogs      from "./pages/Blogs";
import Experience from "./pages/Experience";
import Login      from "./pages/Login";

// Admin bundle — lazy loaded so public visitors never download it
const AdminLayout        = lazy(() => import("./layouts/DashboardLayout"));
const DashboardHome      = lazy(() => import("./dashboard/pages/DashboardHome"));
const MessagesPage       = lazy(() => import("./dashboard/pages/MessagesPage"));
const AdminProfile       = lazy(() => import("./dashboard/pages/AdminPages").then(m => ({ default: m.AdminProfile })));
const AdminSkills        = lazy(() => import("./dashboard/pages/AdminPages").then(m => ({ default: m.AdminSkills })));
const AdminProjects      = lazy(() => import("./dashboard/pages/AdminPages").then(m => ({ default: m.AdminProjects })));
const AdminProjectImages = lazy(() => import("./dashboard/pages/AdminPages").then(m => ({ default: m.AdminProjectImages })));
const AdminExperience    = lazy(() => import("./dashboard/pages/AdminPages").then(m => ({ default: m.AdminExperience })));
const AdminEducation     = lazy(() => import("./dashboard/pages/AdminPages").then(m => ({ default: m.AdminEducation })));
const AdminCertifications= lazy(() => import("./dashboard/pages/AdminPages").then(m => ({ default: m.AdminCertifications })));
const AdminBlogCategories= lazy(() => import("./dashboard/pages/AdminPages").then(m => ({ default: m.AdminBlogCategories })));
const AdminBlogs         = lazy(() => import("./dashboard/pages/AdminPages").then(m => ({ default: m.AdminBlogs })));
const AdminTestimonials  = lazy(() => import("./dashboard/pages/AdminPages").then(m => ({ default: m.AdminTestimonials })));
const AdminSocialLinks   = lazy(() => import("./dashboard/pages/AdminPages").then(m => ({ default: m.AdminSocialLinks })));
const AdminResume        = lazy(() => import("./dashboard/pages/AdminPages").then(m => ({ default: m.AdminResume })));
const AdminSettings      = lazy(() => import("./dashboard/pages/AdminPages").then(m => ({ default: m.AdminSettings })));
const RegisterAdmin      = lazy(() => import("./dashboard/pages/RegisterAdminPage"));

// Spinner shown while lazy chunks download
function AdminLoader() {
  return (
    <div className="bg-portek-bg min-h-screen flex items-center justify-center">
      <span className="w-10 h-10 border-2 border-portek-green/30 border-t-portek-green rounded-full animate-spin" />
    </div>
  );
}

function A({ children }) {
  return <Suspense fallback={<AdminLoader />}>{children}</Suspense>;
}

export default function App() {
  return (
    <Routes>
      {/* ── Public ── */}
      <Route element={<MainLayout />}>
        <Route path="/"           element={<Home />} />
        <Route path="/about"      element={<About />} />
        <Route path="/blogs"      element={<Blogs />} />
        <Route path="/projects"   element={<Projects />} />
        <Route path="/skills"     element={<Skills />} />
        <Route path="/login"      element={<Login />} />
        <Route path="/contact"    element={<Contact />} />
        <Route path="/experience" element={<Experience />} />
      </Route>

      {/* ── Admin (lazy) ── */}
      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<A><AdminLayout /></A>}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard"       element={<A><DashboardHome /></A>} />
          <Route path="profile"         element={<A><AdminProfile /></A>} />
          <Route path="skills"          element={<A><AdminSkills /></A>} />
          <Route path="projects"        element={<A><AdminProjects /></A>} />
          <Route path="project-images"  element={<A><AdminProjectImages /></A>} />
          <Route path="experience"      element={<A><AdminExperience /></A>} />
          <Route path="education"       element={<A><AdminEducation /></A>} />
          <Route path="certifications"  element={<A><AdminCertifications /></A>} />
          <Route path="blog-categories" element={<A><AdminBlogCategories /></A>} />
          <Route path="blogs"           element={<A><AdminBlogs /></A>} />
          <Route path="messages"        element={<A><MessagesPage /></A>} />
          <Route path="testimonials"    element={<A><AdminTestimonials /></A>} />
          <Route path="social-links"    element={<A><AdminSocialLinks /></A>} />
          <Route path="resume"          element={<A><AdminResume /></A>} />
          <Route path="settings"        element={<A><AdminSettings /></A>} />
          <Route path="register-admin"  element={<A><RegisterAdmin /></A>} />
        </Route>
      </Route>
    </Routes>
  );
}
