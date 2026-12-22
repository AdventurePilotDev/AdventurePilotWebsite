import type { Metadata } from "next";
import { getEntries } from "@/lib/content";
import RoadClosed from "../components/RoadClosed";
import EntryList from "../components/EntryList";

export const metadata: Metadata = {
  title: "Blog",
  alternates: { canonical: "/blog" },
};

export default function Blog() {
  const posts = getEntries("blog");
  if (posts.length === 0) return <RoadClosed />;
  return (
    <main>
      <header>
        <div className="container">
          <span className="kicker">Blog</span>
          <h1>Latest Blog Posts</h1>
        </div>
      </header>
      <section>
        <div className="container">
          <EntryList kind="blog" entries={posts} />
        </div>
      </section>
    </main>
  );
}