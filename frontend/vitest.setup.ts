import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach, beforeAll } from "vitest";

afterEach(() => {
  cleanup();
});

beforeAll(() => {
  // jsdom does not implement the native dialog element's modal behaviour, so
  // the methods Dialog calls are stubbed to flip `open` the way a browser
  // would. This covers the wiring; real modal semantics (focus trap, Escape,
  // top layer) are the browser's job and are checked in the E2E suite.
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.open = true;
    };
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event("close"));
    };
  }
});
