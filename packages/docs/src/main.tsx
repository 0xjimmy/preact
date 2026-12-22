/// <reference types="vite/client" />
import { LocationProvider, hydrate } from "preact-iso";
import { App } from "./app";
import "./index.css";

const root = document.getElementById("app");
if (root === null) throw new Error("Missing #app root element");
hydrate(
  <LocationProvider>
    <App />
  </LocationProvider>,
  root,
);
