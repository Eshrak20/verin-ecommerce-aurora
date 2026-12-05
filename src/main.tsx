import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { Toaster } from "sonner";
import AppShell from "./components/shared/AppShell";
import "./index.css";
import { store } from "./redux/store.ts";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <AppShell />
    </Provider>
    <Toaster richColors position="top-center" closeButton />
  </StrictMode>,
);
