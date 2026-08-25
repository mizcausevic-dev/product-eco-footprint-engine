import React from "react";
import ReactDOM from "react-dom/client";
import { FootprintApp } from "@/components/footprint-app";
import "@/app/globals.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <FootprintApp />
  </React.StrictMode>
);
