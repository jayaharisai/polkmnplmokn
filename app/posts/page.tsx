import type { Metadata } from "next";
import Navbar from "@/components/navbar";
import PostsBoard from "@/components/posts/PostsBoard";
import "@/components/posts/posts.css";

export const metadata: Metadata = { title: "Posts · Tothala Jayaharisai", description: "Write-ups on design, product, code and craft." };

export default function Page() {
  return (
    <main>
      <Navbar />
      <section className="posts" data-theme="dark">
        <PostsBoard />
      </section>
    </main>
  );
}
