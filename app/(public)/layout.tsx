import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Marquee } from "@/components/ui/Marquee";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <Marquee />
      <main>{children}</main>
      <Footer />
    </>
  );
}
