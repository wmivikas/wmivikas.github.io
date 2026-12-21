import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import App from "./App.tsx";

// Addresses used to look like /#/blog/name. Turn old links into /blog/name.
function newAddress() {
  const { hash } = window.location;
  return hash.startsWith("#/") ? import.meta.env.BASE_URL + hash.replace(/^#\/+/, "") : null;
}

const address = newAddress();
if (address) window.history.replaceState(null, "", address);

// An old link opened while the site is already showing does not reload the page.
window.addEventListener("hashchange", () => {
  const next = newAddress();
  if (next) window.location.replace(next);
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
