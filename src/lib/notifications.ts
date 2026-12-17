import Swal from "sweetalert2";

const toastDefaults = {
  toast: true,
  position: "top-end" as const,
  showConfirmButton: false,
  timer: 3600,
  timerProgressBar: true,
  background: "var(--toast-background, #fff)",
  color: "var(--toast-foreground, #2b2420)",
  customClass: { popup: "auth-toast" },
  showClass: { popup: "swal2-show" },
  hideClass: { popup: "swal2-hide" },
};

const show = (icon: "success" | "error" | "warning" | "info", title: string) => {
  const currentTitle = Swal.getTitle()?.textContent;
  if (Swal.isVisible() && currentTitle === title) return;
  const isDark = document.documentElement.classList.contains("dark");

  void Swal.fire({
    ...toastDefaults,
    icon,
    title,
    background: isDark ? "#2b2420" : "#ffffff",
    color: isDark ? "#fdfcf9" : "#2b2420",
  });
};

export const showToast = {
  success: (title: string) => show("success", title),
  error: (title: string) => show("error", title),
  warning: (title: string) => show("warning", title),
  info: (title: string) => show("info", title),
};
