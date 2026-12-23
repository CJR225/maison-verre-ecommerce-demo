"use client";

import Form from "next/form";
import { useRef } from "react";

const icon = {
  width: 20,
  height: 20,
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  "aria-hidden": true,
};

export function SearchDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);

  function open() {
    dialog.current?.showModal();
    // The last search is still in the field, so select it for quick replacement.
    input.current?.focus();
    input.current?.select();
  }

  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        aria-label="Search"
        aria-haspopup="dialog"
        onClick={open}
        className="flex size-10 cursor-pointer items-center justify-center"
      >
        <svg {...icon}>
          <circle cx="8.5" cy="8.5" r="5.5" />
          <path d="M12.5 12.5L17 17" />
        </svg>
      </button>

      <dialog
        ref={dialog}
        aria-label="Search"
        // Only the backdrop targets the dialog itself; the panel below covers the rest.
        onClick={(e) => e.target === e.currentTarget && close()}
        className="w-full max-w-none bg-white text-ink shadow-overlay backdrop:bg-black/30"
      >
        <div className="page-x pt-4 pb-10 lg:pt-6 lg:pb-16">
          <Form action="/search" role="search" onSubmit={close} className="mx-auto max-w-prose">
            <div className="flex items-center justify-between">
              <label htmlFor="q" className="label">
                Search products
              </label>
              <button
                type="button"
                aria-label="Close search"
                onClick={close}
                className="-mr-2 flex size-10 cursor-pointer items-center justify-center"
              >
                <svg {...icon}>
                  <path d="M4 4l12 12M16 4L4 16" />
                </svg>
              </button>
            </div>
            <div className="mt-2 flex items-end gap-4">
              <input
                ref={input}
                id="q"
                name="q"
                type="search"
                required
                maxLength={100}
                autoComplete="off"
                enterKeyHint="search"
                className="field [&::-webkit-search-cancel-button]:hidden"
              />
              <button className="btn btn-primary">Search</button>
            </div>
          </Form>
        </div>
      </dialog>
    </>
  );
}
