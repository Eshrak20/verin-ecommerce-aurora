import type { NavbarCategory } from "@/types";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import React from "react";
import { MobileCategoryItem } from "./MobileCategoryItem";

interface MobileCategoryDrawerProps {
  isOpen: boolean;
  categories: NavbarCategory[];
  openMobileCategoryId: number | null;
  openMobileSubCategoryId: number | null;
  onClose: () => void;
  onToggleCategory: (id: number) => void;
  onToggleSubCategory: (id: number) => void;
}

export const MobileCategoryDrawer: React.FC<MobileCategoryDrawerProps> = ({
  isOpen,
  categories,
  openMobileCategoryId,
  openMobileSubCategoryId,
  onClose,
  onToggleCategory,
  onToggleSubCategory,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.24 }} className="fixed inset-0 z-50 lg:hidden">
          <motion.button type="button" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-button-primary/25 backdrop-blur-[2px]" aria-label="Close menu" />
          
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-2 left-2 flex w-[min(76vw,18rem)] flex-col overflow-hidden rounded-2xl border border-border bg-secondary/95 shadow-2xl backdrop-blur-xl sm:inset-y-2 sm:left-3 sm:w-[min(62vw,23rem)] md:w-[min(50vw,24rem)]"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4 sm:px-7">
              <div>
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-primary sm:text-xs">Browse</p>
                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground sm:text-sm">All Categories</h2>
              </div>
              <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full border border-button-primary/20 bg-button-primary text-button-primary-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground" aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
              <div className="space-y-2 sm:space-y-2.5">
                {categories.map((category) => (
                  <MobileCategoryItem
                    key={category.id}
                    category={category}
                    openMobileCategoryId={openMobileCategoryId}
                    openMobileSubCategoryId={openMobileSubCategoryId}
                    onToggleCategory={onToggleCategory}
                    onToggleSubCategory={onToggleSubCategory}
                    onCloseMobileMenu={onClose}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};