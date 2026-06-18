"use client";

import { useState, useRef } from "react";

interface LineItem {
  id: string;
  description: string;
  qty: number;
  rate: number;
}

const GST_RATES = [0, 5, 9, 12, 18, 28];

function generateInvoiceNumber() {
  const now = new Date();
  return `INV-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${Math.floor(Math.random() * 900 + 100)}`;
}

export default function Home() {
  const previewRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const [form, setForm] = useState({
    invoiceNumber: generateInvoiceNumber(),
    invoiceDate: new Date().toISOString().split("T")[0],
    dueDate: "",
    fromName: "",
    fromEmail: "",
    fromAddress: "",
    fromGST: "",
    toName: "",
    toEmail: "",
    toAddress: "",
    toGST: "",
    gstRate: 18,
    notes: "",
  });

  const [items, setItems] = useState<LineItem[]>([
    { id: "1", description: "", qty: 1, rate: 0 },
  ]);

  const updateForm = (key: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        description: "",
        qty: 1,
        rate: 0,
      },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateItem = (id: string, key: keyof LineItem, value: string | number) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [key]: value } : i))
    );
  };

  const subtotal = items.reduce((sum, i) => sum + i.qty * i.rate, 0);
  const gstAmount = (subtotal * form.gstRate) / 100;
  const total = subtotal + gstAmount;

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(n);

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const jsPDF = (await import("jspdf")).default;

      const el = previewRef.current;
      if (!el) return;

      const canvas = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${form.invoiceNumber}.pdf`);
    } catch (e) {
      console.error(e);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F6F2]">
      {/* Header */}
      <header className="border-b border-[#E5E4DF] bg-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <span className="font-mono text-sm text-[#6B7280] tracking-widest uppercase">
              Freelance
            </span>
            <h1 className="text-xl font-semibold text-[#0D0D0D] leading-tight">
              Invoice Generator
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="https://digitalheroesco.com"
              target="_blank"
              rel="noopener noreferrer"
              className="no-print bg-[#2563EB] text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Built for Digital Heroes
            </a>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* LEFT — Form */}
        <div className="space-y-6">
          {/* Invoice Meta */}
          <section className="bg-white rounded-2xl border border-[#E5E4DF] p-6">
            <h2 className="text-xs font-mono uppercase tracking-widest text-[#6B7280] mb-4">
              Invoice Details
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">
                  Invoice No.
                </label>
                <input
                  className="w-full border border-[#E5E4DF] rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-[#F7F6F2]"
                  value={form.invoiceNumber}
                  onChange={(e) => updateForm("invoiceNumber", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">
                  Invoice Date
                </label>
                <input
                  type="date"
                  className="w-full border border-[#E5E4DF] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-[#F7F6F2]"
                  value={form.invoiceDate}
                  onChange={(e) => updateForm("invoiceDate", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  className="w-full border border-[#E5E4DF] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-[#F7F6F2]"
                  value={form.dueDate}
                  onChange={(e) => updateForm("dueDate", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">
                  GST Rate
                </label>
                <select
                  className="w-full border border-[#E5E4DF] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-[#F7F6F2]"
                  value={form.gstRate}
                  onChange={(e) => updateForm("gstRate", Number(e.target.value))}
                >
                  {GST_RATES.map((r) => (
                    <option key={r} value={r}>
                      {r}%
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* From / To */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <section className="bg-white rounded-2xl border border-[#E5E4DF] p-6">
              <h2 className="text-xs font-mono uppercase tracking-widest text-[#6B7280] mb-4">
                From (You)
              </h2>
              <div className="space-y-3">
                {[
                  { key: "fromName", label: "Full Name", placeholder: "Amulya Sharma" },
                  { key: "fromEmail", label: "Email", placeholder: "you@email.com" },
                  { key: "fromAddress", label: "Address", placeholder: "City, State" },
                  { key: "fromGST", label: "GSTIN (optional)", placeholder: "22AAAAA0000A1Z5" },
                ].map(({ key, label, placeholder }) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-[#6B7280] mb-1">
                      {label}
                    </label>
                    <input
                      className="w-full border border-[#E5E4DF] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-[#F7F6F2]"
                      placeholder={placeholder}
                      value={form[key as keyof typeof form]}
                      onChange={(e) => updateForm(key, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-[#E5E4DF] p-6">
              <h2 className="text-xs font-mono uppercase tracking-widest text-[#6B7280] mb-4">
                Bill To (Client)
              </h2>
              <div className="space-y-3">
                {[
                  { key: "toName", label: "Client Name", placeholder: "Client Name" },
                  { key: "toEmail", label: "Email", placeholder: "client@email.com" },
                  { key: "toAddress", label: "Address", placeholder: "City, State" },
                  { key: "toGST", label: "GSTIN (optional)", placeholder: "22BBBBB0000B1Z5" },
                ].map(({ key, label, placeholder }) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-[#6B7280] mb-1">
                      {label}
                    </label>
                    <input
                      className="w-full border border-[#E5E4DF] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-[#F7F6F2]"
                      placeholder={placeholder}
                      value={form[key as keyof typeof form]}
                      onChange={(e) => updateForm(key, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Line Items */}
          <section className="bg-white rounded-2xl border border-[#E5E4DF] p-6">
            <h2 className="text-xs font-mono uppercase tracking-widest text-[#6B7280] mb-4">
              Services / Items
            </h2>
            <div className="space-y-3">
              <div className="grid grid-cols-12 gap-2 text-xs font-medium text-[#6B7280] px-1">
                <span className="col-span-6">Description</span>
                <span className="col-span-2 text-center">Qty</span>
                <span className="col-span-3 text-right">Rate (₹)</span>
                <span className="col-span-1" />
              </div>
              {items.map((item) => (
                <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    className="col-span-6 border border-[#E5E4DF] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-[#F7F6F2]"
                    placeholder="Web design, development..."
                    value={item.description}
                    onChange={(e) => updateItem(item.id, "description", e.target.value)}
                  />
                  <input
                    type="number"
                    min={1}
                    className="col-span-2 border border-[#E5E4DF] rounded-lg px-2 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-[#F7F6F2]"
                    value={item.qty}
                    onChange={(e) => updateItem(item.id, "qty", Number(e.target.value))}
                  />
                  <input
                    type="number"
                    min={0}
                    className="col-span-3 border border-[#E5E4DF] rounded-lg px-3 py-2 text-sm text-right focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-[#F7F6F2]"
                    value={item.rate}
                    onChange={(e) => updateItem(item.id, "rate", Number(e.target.value))}
                  />
                  <button
                    onClick={() => removeItem(item.id)}
                    className="col-span-1 text-[#6B7280] hover:text-red-500 text-lg leading-none flex items-center justify-center"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                onClick={addItem}
                className="mt-2 text-sm text-[#2563EB] font-medium hover:underline"
              >
                + Add item
              </button>
            </div>
          </section>

          {/* Notes */}
          <section className="bg-white rounded-2xl border border-[#E5E4DF] p-6">
            <h2 className="text-xs font-mono uppercase tracking-widest text-[#6B7280] mb-4">
              Notes (optional)
            </h2>
            <textarea
              className="w-full border border-[#E5E4DF] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-[#F7F6F2] resize-none"
              rows={3}
              placeholder="Payment terms, bank details, thank you note..."
              value={form.notes}
              onChange={(e) => updateForm("notes", e.target.value)}
            />
          </section>

          {/* Download Button */}
          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="no-print w-full bg-[#0D0D0D] text-white font-semibold py-4 rounded-2xl hover:bg-[#2563EB] transition-colors text-sm tracking-wide disabled:opacity-60"
          >
            {downloading ? "Generating PDF..." : "Download Invoice PDF"}
          </button>

          {/* Footer credit */}
          <p className="text-center text-xs text-[#6B7280] pb-4">
            Built by{" "}
            <span className="font-medium text-[#0D0D0D]">Amulya Sharma</span>{" "}
            &mdash;{" "}
            <a
              href="mailto:amulyasharma0987@gmail.com"
              className="underline hover:text-[#2563EB]"
            >
              amulyasharma0987@gmail.com
            </a>
          </p>
        </div>

        {/* RIGHT — Live Preview */}
        <div className="xl:sticky xl:top-24 xl:self-start">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-widest text-[#6B7280]">
              Live Preview
            </span>
            <span className="text-xs text-[#6B7280]">Updates as you type</span>
          </div>

          <div
            ref={previewRef}
            className="bg-white rounded-2xl border border-[#E5E4DF] p-8 shadow-sm"
            style={{ minHeight: 600 }}
          >
            {/* Invoice Header */}
            <div className="flex items-start justify-between mb-8">
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-[#6B7280]">
                  Invoice
                </p>
                <p className="text-2xl font-bold text-[#0D0D0D] mt-1">
                  {form.invoiceNumber}
                </p>
              </div>
              <div className="text-right text-sm">
                <p className="text-[#6B7280]">
                  Date:{" "}
                  <span className="text-[#0D0D0D] font-medium">
                    {form.invoiceDate || "—"}
                  </span>
                </p>
                {form.dueDate && (
                  <p className="text-[#6B7280]">
                    Due:{" "}
                    <span className="text-[#0D0D0D] font-medium">
                      {form.dueDate}
                    </span>
                  </p>
                )}
              </div>
            </div>

            {/* From / To */}
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-[#6B7280] mb-2">
                  From
                </p>
                <p className="font-semibold text-[#0D0D0D]">
                  {form.fromName || "Your Name"}
                </p>
                <p className="text-sm text-[#6B7280]">
                  {form.fromEmail || "your@email.com"}
                </p>
                {form.fromAddress && (
                  <p className="text-sm text-[#6B7280]">{form.fromAddress}</p>
                )}
                {form.fromGST && (
                  <p className="text-xs font-mono text-[#6B7280] mt-1">
                    GSTIN: {form.fromGST}
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-[#6B7280] mb-2">
                  Bill To
                </p>
                <p className="font-semibold text-[#0D0D0D]">
                  {form.toName || "Client Name"}
                </p>
                <p className="text-sm text-[#6B7280]">
                  {form.toEmail || "client@email.com"}
                </p>
                {form.toAddress && (
                  <p className="text-sm text-[#6B7280]">{form.toAddress}</p>
                )}
                {form.toGST && (
                  <p className="text-xs font-mono text-[#6B7280] mt-1">
                    GSTIN: {form.toGST}
                  </p>
                )}
              </div>
            </div>

            {/* Line Items Table */}
            <div className="mb-6">
              <div className="grid grid-cols-12 gap-2 text-xs font-mono uppercase tracking-wider text-[#6B7280] border-b border-[#E5E4DF] pb-2 mb-2">
                <span className="col-span-6">Description</span>
                <span className="col-span-2 text-center">Qty</span>
                <span className="col-span-2 text-right">Rate</span>
                <span className="col-span-2 text-right">Amount</span>
              </div>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 gap-2 text-sm py-2 border-b border-[#F7F6F2]"
                >
                  <span className="col-span-6 text-[#0D0D0D]">
                    {item.description || "—"}
                  </span>
                  <span className="col-span-2 text-center text-[#6B7280]">
                    {item.qty}
                  </span>
                  <span className="col-span-2 text-right text-[#6B7280]">
                    {fmt(item.rate)}
                  </span>
                  <span className="col-span-2 text-right font-medium text-[#0D0D0D]">
                    {fmt(item.qty * item.rate)}
                  </span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="ml-auto max-w-xs space-y-2 text-sm">
              <div className="flex justify-between text-[#6B7280]">
                <span>Subtotal</span>
                <span>{fmt(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#6B7280]">
                <span>GST ({form.gstRate}%)</span>
                <span>{fmt(gstAmount)}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-[#0D0D0D] border-t border-[#E5E4DF] pt-2 mt-2">
                <span>Total</span>
                <span>{fmt(total)}</span>
              </div>
            </div>

            {/* Notes */}
            {form.notes && (
              <div className="mt-6 pt-4 border-t border-[#E5E4DF]">
                <p className="text-xs font-mono uppercase tracking-widest text-[#6B7280] mb-1">
                  Notes
                </p>
                <p className="text-sm text-[#6B7280] whitespace-pre-line">
                  {form.notes}
                </p>
              </div>
            )}

            {/* Footer */}
            <div className="mt-8 pt-4 border-t border-[#E5E4DF] flex items-center justify-between">
              <p className="text-xs text-[#6B7280]">
                {form.fromName || "Your Name"} &bull;{" "}
                {form.fromEmail || "your@email.com"}
              </p>
              <a
                href="https://digitalheroesco.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#2563EB] hover:underline font-medium"
              >
                Built for Digital Heroes
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
