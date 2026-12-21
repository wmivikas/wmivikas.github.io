import { FaRegNewspaper } from "react-icons/fa6";

import { news } from "@/data/news";

export default function NewsSection() {
  return (
    <div className="space-y-6">
      <div className="flex flex-row justify-center items-center gap-2 text-plus font-semibold">
        <FaRegNewspaper />
        News
      </div>

      <ul className="space-y-1">
        {news.map((item, index) => (
          <li
            key={index}
            className="flex flex-col sm:flex-row sm:gap-6 py-2 px-4 rounded-sm hover:bg-muted/80"
          >
            <span className="text-sm text-muted-foreground font-medium shrink-0 sm:w-24 sm:pt-0.5">
              {item.date}
            </span>
            <span className="text-base">
              {item.text}
              {item.link && (
                <>
                  {" "}
                  <a
                    href={item.link}
                    target={item.link.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="font-medium underline underline-offset-4 hover:opacity-80"
                  >
                    {item.linkLabel || "Link"}
                  </a>
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
