import { useEffect, useRef, useState } from "react";
import NavbarCategories from "./category-navbar/NavbarCategories";
import NavbarMain from "./main-navbar/NavbarMain";


export const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [isMainNavVisible, setIsMainNavVisible] = useState(true);
  const previousScrollY = useRef(0);
  const lastVisibilityChangeY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (window.innerWidth < 1024) {
        setHasScrolled(currentScrollY > 80);
        setIsMainNavVisible(true);
        previousScrollY.current = currentScrollY;
        lastVisibilityChangeY.current = currentScrollY;
        return;
      }

      setHasScrolled(currentScrollY > 80);

      if (currentScrollY <= 80) {
        setIsMainNavVisible(true);
        lastVisibilityChangeY.current = currentScrollY;
      } else if (
        Math.abs(currentScrollY - lastVisibilityChangeY.current) > 12
      ) {
        if (currentScrollY > previousScrollY.current) {
          setIsMainNavVisible(false);
          lastVisibilityChangeY.current = currentScrollY;
        } else if (currentScrollY < previousScrollY.current) {
          setIsMainNavVisible(true);
          lastVisibilityChangeY.current = currentScrollY;
        }
      }

      previousScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const toggleMobileMenu = (): void => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  return (
    <header className="w-full">
      {/* 1st Layer: Search, Logo, Actions */}
      <NavbarMain
        toggleMobileMenu={toggleMobileMenu}
        isMobileMenuOpen={isMobileMenuOpen}
        hasScrolled={hasScrolled}
        isVisible={isMainNavVisible}
      />

      {/* 2nd Layer: Categories with Dropdown */}
      <NavbarCategories
        isMobileMenuOpen={isMobileMenuOpen}
        hasScrolled={hasScrolled}
        offsetMainNav={hasScrolled && isMainNavVisible}
        onCloseMobileMenu={() => setIsMobileMenuOpen(false)}
      />
    </header>
  );
};

export default Navbar;
