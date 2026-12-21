import { Link } from "react-router";
import { LuNotebookPen } from "react-icons/lu";

import { usePageTitle } from "@/hooks/use-pagetitle";
import { formatDate } from "@/lib/utils";
import { posts } from "@/data/posts";

export default function BlogPage() {
  usePageTitle("Blog");

  return (
    <div className="mx-auto w-full max-w-5xl">
      <h1 className="flex flex-row justify-center items-center gap-4 text-4xl font-semibold">
        <LuNotebookPen />
        Blog
      </h1>

      {posts.length === 0 && (
        <p className="text-center text-muted-foreground mt-10">No posts yet.</p>
      )}

      <div className="mt-10 space-y-4">
        {posts.map((post) => (
          <Link
            key={post.slug}
            to={`/blog/${post.slug}/`}
            className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 p-4 rounded-md border hover:bg-muted/80"
          >
            {post.cover && (
              <img
                src={post.cover}
                alt=""
                className="w-full sm:w-72 shrink-0 rounded"
                loading="lazy"
              />
            )}
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">{post.title}</h2>
              <div className="text-sm text-muted-foreground">{formatDate(post.date)}</div>
              {post.summary && <p className="text-base">{post.summary}</p>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
