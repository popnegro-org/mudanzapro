import React, { useState } from "react";
import { ChevronDown, ChevronUp, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { MUDANZA_FAQ } from "../seo/content";

export default function FAQSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const toggleFAQ = (idx: number) => setOpenIdx((prev) => (prev === idx ? null : idx));

  return (
    <section id="faq-seccion" className="border-b border-gray-100 bg-slate-50 px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-10">
        <div className="space-y-3 text-center">
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-600">RESPUESTAS RÁPIDAS</span>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Preguntas frecuentes sobre planificación de mudanzas</h1>
          <p className="mx-auto max-w-xl text-sm text-gray-500">Información práctica para preparar un traslado y solicitar un presupuesto.</p>
        </div>
        <div className="space-y-4">
          {MUDANZA_FAQ.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <motion.article key={item.q} layout className={`overflow-hidden rounded-2xl border transition-all duration-300 ${isOpen ? "border-amber-500/30 bg-white shadow-md ring-1 ring-amber-500/5" : "border-gray-100 bg-white shadow-2xs hover:border-gray-200"}`}>
                <h2 className="m-0">
                  <button type="button" onClick={() => toggleFAQ(idx)} className="flex w-full cursor-pointer items-center justify-between gap-4 p-5 text-left transition-colors focus:outline-none" aria-expanded={isOpen} aria-controls={`faq-answer-${idx}`}>
                    <span className="flex items-center gap-3">
                      <HelpCircle className={`h-5 w-5 shrink-0 transition-colors duration-300 ${isOpen ? "text-amber-500" : "text-gray-400"}`} aria-hidden="true" />
                      <span className={`text-xs font-bold transition-colors duration-300 sm:text-sm ${isOpen ? "text-gray-900" : "text-gray-700"}`}>{item.q}</span>
                    </span>
                    <span className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors duration-300 ${isOpen ? "bg-amber-100 text-amber-600" : "bg-slate-100 text-gray-400"}`} aria-hidden="true">
                      {isOpen ? <ChevronUp className="h-3.5 w-3.5 stroke-[2.5]" /> : <ChevronDown className="h-3.5 w-3.5 stroke-[2.5]" />}
                    </span>
                  </button>
                </h2>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div id={`faq-answer-${idx}`} role="region" aria-label={`Respuesta a: ${item.q}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: "easeInOut" }}>
                      <div className="border-t border-slate-50 px-5 pb-5 pt-0 text-xs leading-relaxed text-gray-600">
                        <p className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-xs leading-relaxed text-gray-600">{item.a}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
