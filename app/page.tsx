// Page = just the sections in order. Each section owns its own file + CSS module.
import About from "@/components/About"; // white "About NIO" sheet
import DetailsRows from "@/components/DetailsRows"; // "Crafted down to the last detail" tiles
import Footer from "@/components/Footer"; // black footer
import Hero from "@/components/Hero"; // LIMITLESS hero
import Loader from "@/components/Loader"; // intro loading screen
import Nav from "@/components/Nav"; // fixed header + mobile menu + progress bar
import Products from "@/components/Products"; // tabs + model carousel

export default function Page() {
  return (
    <>
      <Loader /> {/* 1. intro screen (covers everything, then slides away) */}
      <Nav /> {/* 2. fixed navigation */}
      <main>
        <Hero /> {/* 3. hero */}
        <About /> {/* 4. about + "Our Power" */}
        <Products /> {/* 5. products */}
        <DetailsRows /> {/* 6. design details */}
      </main>
      <Footer /> {/* 7. footer */}
    </>
  );
}
