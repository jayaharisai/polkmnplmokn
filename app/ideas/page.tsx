import type { Metadata } from "next";
import Navbar from "@/components/navbar";
import IdeasBoard from "@/components/ideas/IdeasBoard";
import "@/components/ideas/ideas.css";

export const metadata: Metadata = { title: "Ideas · Tothala Jayaharisai", description: "Half-formed thoughts, experiments and things to build." };

export default function Page() {
  return (
    <main>
      <Navbar />
      <section className="ideas" data-theme="dark">
        <IdeasBoard />
      </section>
    </main>
  );
}
