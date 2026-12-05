import { useGetNavbarCategoriesQuery } from "@/redux/api/home.api";
import type { NavbarCategory } from "@/types";
import React, { useEffect, useRef, useState } from "react";
import { CategoryScroller } from "./CategoryScroller";
import { DesktopDropdown } from "./DesktopDropdown";
import { MobileCategoryDrawer } from "./MobileCategoryDrawer";

interface NavbarCategoriesProps {
  isMobileMenuOpen: boolean;
  hasScrolled: boolean;
  offsetMainNav: boolean;
  onCloseMobileMenu?: () => void;
}

export const NavbarCategories: React.FC<NavbarCategoriesProps> = ({
  isMobileMenuOpen,
  hasScrolled,
  offsetMainNav,
  onCloseMobileMenu,
}) => {
  const { data } = useGetNavbarCategoriesQuery();
  
  const categories = data?.data ?? [];

  const [activeHoverCategory, setActiveHoverCategory] = useState<number | null>(null);
  const [activeHoverSubCategory, setActiveHoverSubCategory] = useState<number | null>(null);
  const [openMobileCategoryId, setOpenMobileCategoryId] = useState<number | null>(null);
  const [openMobileSubCategoryId, setOpenMobileSubCategoryId] = useState<number | null>(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ left: 0, top: 0 });
  const [brandDropdownPosition, setBrandDropdownPosition] = useState({ left: 0, top: 0 });

  const categoryScrollerRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const hoverCloseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelHoverClose = () => {
    if (hoverCloseTimeoutRef.current) {
      clearTimeout(hoverCloseTimeoutRef.current);
      hoverCloseTimeoutRef.current = null;
    }
  };

  const scheduleHoverClose = () => {
    cancelHoverClose();
    hoverCloseTimeoutRef.current = setTimeout(() => { 
      setActiveHoverCategory(null);
      setActiveHoverSubCategory(null);
    }, 140);
  };

  useEffect(() => () => { if (hoverCloseTimeoutRef.current) clearTimeout(hoverCloseTimeoutRef.current); }, []);

  // Scroll & Resize listeners effect
  useEffect(() => {
    const scroller = categoryScrollerRef.current;
    if (!scroller) return;

    const updateScrollState = () => {
      setCanScrollLeft(scroller.scrollLeft > 2);
      setCanScrollRight(scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 2);
    };

    updateScrollState();
    scroller.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(scroller);

    return () => {
      scroller.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      resizeObserver.disconnect();
    };
  }, [categories.length]);

  const scrollCategories = (direction: -1 | 1) => {
    const scroller = categoryScrollerRef.current;
    if (!scroller) return;
    setActiveHoverCategory(null);
    setActiveHoverSubCategory(null);
    scroller.scrollBy({ left: direction * scroller.clientWidth * 0.75, behavior: "smooth" });
  };

  const openCategoryMenu = (event: React.MouseEvent<HTMLLIElement>, category: NavbarCategory) => {
    cancelHoverClose();
    const nav = navRef.current;
    const scroller = categoryScrollerRef.current;
    if (!nav || !scroller) return;

    const navRect = nav.getBoundingClientRect();
    const itemRect = event.currentTarget.getBoundingClientRect();
    const dropdownWidth = 240;
    const edgePadding = 16;
    setDropdownPosition({
      left: Math.max(
        0,
        Math.min(
          itemRect.left - navRect.left,
          nav.clientWidth - dropdownWidth - edgePadding,
        ),
      ),
      top: scroller.offsetHeight,
    });
    setActiveHoverCategory(category.id);
    setActiveHoverSubCategory(null);
  };

  const openBrandMenu = (event: React.MouseEvent<HTMLLIElement>, subCategory: NavbarCategory["sub_categories"][number]) => {
    cancelHoverClose();
    const nav = navRef.current;
    if (!nav || !subCategory.brands?.length) {
      setActiveHoverSubCategory(null);
      return;
    }

    const navRect = nav.getBoundingClientRect();
    const rowRect = event.currentTarget.getBoundingClientRect();
    const brandDropdownWidth = 208;
    const dropdownWidth = 240;
    const edgePadding = 12;
    const rightPosition = dropdownPosition.left + dropdownWidth;
    const opensRight =
      rightPosition + brandDropdownWidth <= nav.clientWidth - edgePadding;
    setBrandDropdownPosition({
      left: Math.max(
        0,
        Math.min(
          opensRight ? rightPosition : dropdownPosition.left - brandDropdownWidth,
          nav.clientWidth - brandDropdownWidth - edgePadding,
        ),
      ),
      top: rowRect.top - navRect.top,
    });
    setActiveHoverSubCategory(subCategory.id);
  };

  // Body overflow locking for mobile
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prevOverflow; };
  }, [isMobileMenuOpen]);

  const activeCategoryData = categories.find((c) => c.id === activeHoverCategory);

  return (
    <>
      {hasScrolled && <div aria-hidden="true" className="hidden h-13.5 lg:block" />}

      <nav
        ref={navRef}
        onMouseEnter={cancelHoverClose}
        onMouseLeave={scheduleHoverClose}
        className={`z-30 hidden border-b border-border bg-secondary transition-[top] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:block ${hasScrolled ? `fixed inset-x-0 ${offsetMainNav ? "top-18.75" : "top-0"}` : "relative"
          }`}
      >
        <CategoryScroller
          categories={categories}
          activeHoverCategory={activeHoverCategory}
          canScrollLeft={canScrollLeft}
          canScrollRight={canScrollRight}
          categoryScrollerRef={categoryScrollerRef}
          onCategoryMouseEnter={openCategoryMenu}
          onScrollCategories={scrollCategories}
          onResetHover={() => { setActiveHoverCategory(null); setActiveHoverSubCategory(null); }}
          onScroll={() => {
            // Recalculate dropdown left position on scroll if needed
          }}
        />

        {activeCategoryData && (
          <DesktopDropdown
            category={activeCategoryData}
            activeHoverSubCategory={activeHoverSubCategory}
            dropdownPosition={dropdownPosition}
            brandDropdownPosition={brandDropdownPosition}
            onOpenBrandMenu={openBrandMenu}
          />
        )}
      </nav>

      <MobileCategoryDrawer
        isOpen={isMobileMenuOpen}
        categories={categories}
        openMobileCategoryId={openMobileCategoryId}
        openMobileSubCategoryId={openMobileSubCategoryId}
        onClose={onCloseMobileMenu ?? (() => { })}
        onToggleCategory={(id: number) => {
          setOpenMobileCategoryId((curr) => (curr === id ? null : id));
          setOpenMobileSubCategoryId(null);
        }}
        onToggleSubCategory={(id: number) => {
          setOpenMobileSubCategoryId((curr) => (curr === id ? null : id));
        }}
      />
    </>
  );
};

export default NavbarCategories;