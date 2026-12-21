import { BrowserRouter as Router, Routes, Route } from "react-router";

import Layout from "@/layout";
import { loadLazy } from "@/lib/loadComponent";
import { ThemeProvider } from "@/components/theme-provider";
import { ScrollToTop } from "@/hooks/scroll-to-top";

const HomePage = loadLazy(() => import("@/pages/home"));
const PublicationsPage = loadLazy(() => import("@/pages/publications"));
const BlogPage = loadLazy(() => import("@/pages/blog"));
const BlogPostPage = loadLazy(() => import("@/pages/blog/post"));
const NotFoundPage = loadLazy(() => import("@/pages/notfound"));

export default function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <Router basename={import.meta.env.BASE_URL}>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="publications" element={<PublicationsPage />} />
            <Route path="blog" element={<BlogPage />} />
            <Route path="blog/:slug" element={<BlogPostPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Router>
    </ThemeProvider>
  );
}
