import { motion } from "motion/react";
import { Copy, Save, Share2 } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface ContentCardProps {
  content: {
    title: string;
    content: string;
    metaDescription: string;
    seoKeywords: string[];
    summary: string[];
  };
  onSave?: (content: any) => void;
}

export default function ContentCard({ content, onSave }: ContentCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="w-full max-w-5xl mx-auto flex flex-col mt-8"
    >
      <div className="flex justify-end mb-4 gap-2">
        <button className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs font-bold rounded-lg hover:text-white transition-colors flex items-center gap-2">
          <Copy className="w-4 h-4" /> COPY
        </button>
        <button 
          onClick={() => onSave && onSave(content)}
          className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-bold rounded-lg hover:bg-emerald-500 hover:text-[#FAFAFA] transition-colors flex items-center gap-2"
        >
          <Save className="w-4 h-4" /> SAVE DRAFT
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 auto-rows-min text-left">
        {/* Main Content Area */}
        <div className="md:col-span-3 bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col overflow-hidden shadow-2xl relative">
          <div className="absolute top-0 right-0 p-4 flex gap-2">
             <div className="px-2 py-1 bg-zinc-800 text-zinc-400 text-[10px] rounded border border-zinc-700 font-bold tracking-widest">PREVIEW</div>
          </div>
          <div className="p-8 h-[500px] overflow-y-auto custom-scrollbar">
            <article className="prose prose-invert max-w-none prose-headings:text-[#FAFAFA] prose-p:text-zinc-400 prose-a:text-emerald-500 prose-strong:text-zinc-200">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent italic mb-6 leading-tight pb-2">{content.title}</h1>
              <ReactMarkdown>{content.content}</ReactMarkdown>
            </article>
          </div>
        </div>

        {/* Bento Boxes */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-xl">
          <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-3 block">SEO Keywords</label>
          <div className="flex flex-wrap gap-2">
            {content.seoKeywords.map((kw, i) => (
              <span key={i} className="px-2 py-1 bg-zinc-800 rounded-md text-[10px] text-zinc-300">#{kw.replace(/\s+/g, '')}</span>
            ))}
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col h-full shadow-xl">
          <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-3 block">Meta Description</label>
          <p className="text-xs text-zinc-400 italic leading-relaxed flex-1">"{content.metaDescription}"</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col h-full shadow-xl">
          <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-3 block">Summary / Key Points</label>
          <ul className="text-xs text-zinc-300 leading-snug space-y-2 flex-1">
            {content.summary.map((point, i) => (
              <li key={i} className="flex gap-2">
                 <span className="text-emerald-500 font-bold">›</span> {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
