import Navbar from "@/component/common/navbar";
import Footer from "@/component/common/Footer";
import ChristmasFall from "@/component/ui/ChristmasFall";
import ChristmasSound from "@/component/ui/ChristmasSound";
import ChristmasPopup from "@/component/ui/ChristmasPopup";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
      <ChristmasFall />
      <ChristmasSound />
      <ChristmasPopup />
    </>
  );
}
