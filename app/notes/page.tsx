import type { Metadata } from "next";
import Navbar from "@/components/navbar";
import NotesBoard from "@/components/notes/NotesBoard";
import "@/components/notes/notes.css";

export const metadata: Metadata = { title: "Notes · Tothala Jayaharisai", description: "Learning notes organised as paths you can follow step by step." };

export default function Page() {
  return (
    <main>
      <Navbar />
      <section className="notes" data-theme="dark">
        <NotesBoard />
      </section>
    </main>
  );
}
