import Navbar from "@/components/navbar";
import Hero from "@/components/sections/hero";
import Process from "@/components/sections/process";
import Learning from "@/components/sections/learning";
import Work from "@/components/sections/work";
import Contact from "@/components/sections/contact";

export default function Page() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Process />
      <Learning />
      <Work />
      <Contact />
    </main>
  );
}
