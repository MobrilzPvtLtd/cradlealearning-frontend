"use client";

import { useEffect, useState } from "react";

export default function ReceiptPreviewPage() {
  const [previewUrl, setPreviewUrl] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = "";

    async function loadReceipt() {
      try {
        const source = new URL(new URLSearchParams(window.location.search).get("url") ?? "");
        if (source.protocol !== "https:" && source.protocol !== "http:") {
          throw new Error("Invalid receipt URL");
        }
        setSourceUrl(source.href);

        const response = await fetch(source, { signal: controller.signal, credentials: "omit" });
        if (!response.ok) throw new Error("Receipt could not be loaded");

        const receipt = await response.blob();
        if (!(await receipt.slice(0, 1024).text()).includes("%PDF-")) {
          throw new Error("Attachment is not a PDF");
        }
        if (controller.signal.aborted) return;

        objectUrl = URL.createObjectURL(receipt.slice(0, receipt.size, "application/pdf"));
        setPreviewUrl(objectUrl);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    void loadReceipt();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  if (previewUrl) {
    return <iframe src={previewUrl} title="Invoice receipt PDF" className="h-dvh w-full border-0" />;
  }

  return (
    <main className="p-6 text-sm text-gray-700">
      <p role="status">{failed ? "Unable to load the PDF preview." : "Loading receipt…"}</p>
      {failed && sourceUrl && (
        <a href={sourceUrl} className="mt-2 inline-block text-blue-600 underline">
          Open original attachment
        </a>
      )}
    </main>
  );
}
