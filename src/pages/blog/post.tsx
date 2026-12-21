import { Link, useParams } from "react-router";
import { LuArrowLeft } from "react-icons/lu";

import NotFoundPage from "@/pages/notfound";
import { usePageTitle } from "@/hooks/use-pagetitle";
import { formatDate } from "@/lib/utils";
import { posts } from "@/data/posts";
import { profile } from "@/data/profile";
import type { Post } from "@/types/content";

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = posts.find((item) => item.slug === slug);
  return post ? <Article post={post} /> : <NotFoundPage />;
}

function Article({ post }: { post: Post }) {
  usePageTitle(post.title);

  return (
    <article className="mx-auto w-full max-w-5xl">
      <Link
        to="/blog/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <LuArrowLeft />
        All posts
      </Link>
      <h1 className="mt-6 text-3xl sm:text-4xl font-semibold text-balance">{post.title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        {profile.name} · {formatDate(post.date)}
      </p>
      <div
        className="prose sm:prose-lg dark:prose-invert max-w-none mt-8 prose-img:w-full prose-img:rounded-md prose-table:block prose-table:overflow-x-auto prose-th:whitespace-nowrap prose-td:min-w-28"
        dangerouslySetInnerHTML={{ __html: post.html }}
      />
    </article>
  );
}
