
import { motion } from "framer-motion";
import { Sparkles, ShieldCheck, Zap } from "lucide-react";

export default function AuthLayout({ children, subtitle }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080B16] text-white">
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />

      <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl items-center gap-12 px-5 py-10 lg:grid-cols-2 lg:px-12">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="hidden lg:block"
        >
          <a href="/" className="mb-16 inline-flex items-center gap-3">
            <div className="rounded-xl bg-violet-600 p-3">
              <Sparkles size={25} />
            </div>
            <span className="text-2xl font-bold">
              BriefReady<span className="text-violet-400"> AI</span>
            </span>
          </a>

          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.3em] text-violet-400">
            Requirements intelligence
          </p>

          <h1 className="max-w-xl text-5xl font-bold leading-tight xl:text-6xl">
            Turn scattered ideas into
            <span className="gradient-text"> clear projects.</span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-400">
            From scattered conversations to development-ready clarity.
            Understand what to build before writing your first line of code.
          </p>

          <div className="mt-12 space-y-5">
            {[
              {
                icon: ShieldCheck,
                title: "Evidence-backed requirements",
                desc: "Keep track of where project requirements come from."
              },
              {
                icon: Zap,
                title: "Smarter project planning",
                desc: "Find missing information before development begins."
              }
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-4">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-violet-300">
                  <item.icon size={22} />
                </div>
                <div>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto w-full max-w-md"
        >
          <div className="mb-8 text-center lg:hidden">
            <a href="/" className="inline-flex items-center gap-2 text-2xl font-bold">
              <Sparkles className="text-violet-400" />
              BriefReady <span className="text-violet-400">AI</span>
            </a>
            <p className="mt-2 text-sm text-slate-400">{subtitle}</p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#11182B]/90 p-6 shadow-2xl shadow-violet-950/20 backdrop-blur-xl sm:p-9">
            {children}
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            BriefReady AI · From conversations to clarity
          </p>
        </motion.div>
      </div>
    </div>
  );
}
