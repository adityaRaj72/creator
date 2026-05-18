import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, MessageSquare, BookOpen, Search, LogIn, UserPlus, X, Loader2, Save } from "lucide-react";
import ThreeHero from "./components/ThreeHero";
import Navbar from "./components/Navbar";
import ContentCard from "./components/ContentCard";
import { auth, db } from "./lib/firebase";
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "firebase/auth";
import { collection, addDoc, serverTimestamp, getDocs, query, orderBy, doc, deleteDoc } from "firebase/firestore";

interface GeneratedContent {
  id?: string;
  topic?: string;
  title: string;
  content: string;
  metaDescription: string;
  seoKeywords: string[];
  summary: string[];
  type?: string;
  status?: string;
  createdAt?: any;
}

export default function App() {
  const [topic, setTopic] = useState("");
  const [contentType, setContentType] = useState("blog");
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GeneratedContent | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [savedPosts, setSavedPosts] = useState<GeneratedContent[]>([]);
  const [showDashboard, setShowDashboard] = useState(false);

  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        setShowAuthModal(false);
        loadSavedPosts(u.uid);
      } else {
        setSavedPosts([]);
      }
    });
    return () => unsub();
  }, []);

  const loadSavedPosts = async (userId: string) => {
    try {
      const q = query(collection(db, "posts")); // rules restrict to user's posts
      const snapshot = await getDocs(q);
      const posts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as GeneratedContent[];
      setSavedPosts(posts);
    } catch (error) {
      console.error("Failed to load posts:", error);
    }
  };

  const handleGenerate = async () => {
    if (!topic) return;
    setIsGenerating(true);
    setResult(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, type: contentType }),
      });
      
      const data = await response.json();
      setResult({ ...data, type: contentType });
      
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (error) {
      console.error("Generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAuth = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Auth error:", error);
      alert("Authentication failed. " + (error as Error).message);
    }
  };

  const handleSave = async (contentToSave: GeneratedContent) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    
    try {
      await addDoc(collection(db, "posts"), {
        userId: user.uid,
        topic: topic,
        title: contentToSave.title,
        content: contentToSave.content,
        metaDescription: contentToSave.metaDescription,
        seoKeywords: contentToSave.seoKeywords,
        summary: contentToSave.summary,
        type: contentToSave.type || contentType,
        status: "draft",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      alert("Post saved to drafts!");
      loadSavedPosts(user.uid);
    } catch (error) {
      console.error("Failed to save post:", error);
      alert("Failed to save post. Please try again.");
    }
  };

  const deletePost = async (postId: string) => {
    try {
      await deleteDoc(doc(db, "posts", postId));
      setSavedPosts(prev => prev.filter(p => p.id !== postId));
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setSavedPosts([]);
      setShowDashboard(false);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      <Navbar 
        onAuthClick={() => setShowAuthModal(true)} 
        user={user} 
        onDashboardClick={() => setShowDashboard(true)}
        onLogout={handleLogout}
      />
      
      <main className="relative">
        {/* Hero Section */}
        <section className="relative h-screen flex flex-col items-center justify-center text-center px-6 overflow-hidden">
          <ThreeHero />
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="z-10 max-w-4xl"
          >
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-6 bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent">
              CREATE WITHOUT<br />BOUNDARIES
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 mb-12 max-w-2xl mx-auto font-light leading-relaxed">
              Transform your abstract ideas into high-performance content with 
              precision-engineered semantic generation.
            </p>

            <div className="w-full max-w-2xl mx-auto relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative flex flex-col md:flex-row gap-3 p-2 bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-zinc-800 shadow-2xl">
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="What's on your mind? (e.g. The future of sustainable energy)"
                  className="flex-1 bg-transparent px-4 py-3 outline-none text-[#FAFAFA] placeholder:text-zinc-500 font-medium"
                  onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
                />
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating || !topic}
                  className="px-8 py-3 bg-[#FAFAFA] text-black font-bold rounded-xl hover:bg-emerald-500 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      ENGINEERING...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      GENERATE
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-6 mt-8">
              {[ 
                { id: "blog", label: "Blog Post", icon: BookOpen },
                { id: "social", label: "Social Media", icon: MessageSquare },
                { id: "seo", label: "SEO Pack", icon: Search },
              ].map((type) => (
                <button
                  key={type.id}
                  onClick={() => setContentType(type.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all font-semibold text-xs ${
                    contentType === type.id
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                      : "bg-zinc-800/50 border-zinc-700/50 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80"
                  }`}
                >
                  <type.icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{type.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Result Section */}
        <AnimatePresence>
          {result && (
            <section ref={resultRef} className="py-24 px-6 bg-[#09090B] border-t border-zinc-800/50">
              <div className="max-w-7xl mx-auto">
                <div className="text-center mb-16">
                  <h2 className="text-4xl font-bold mb-4">Your Content is Ready</h2>
                  <p className="text-zinc-400">
                    Review, edit, and optimize your generated masterpiece.
                  </p>
                </div>
                <ContentCard content={result} onSave={handleSave} />
              </div>
            </section>
          )}
        </AnimatePresence>
      </main>

      {/* Auth Modal */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAuthModal(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-zinc-900 rounded-3xl p-8 shadow-2xl border border-zinc-800"
            >
              <button 
                onClick={() => setShowAuthModal(false)}
                className="absolute top-6 right-6 p-2 text-zinc-500 hover:text-zinc-300"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold mb-2 text-[#FAFAFA]">
                  Welcome to Creator
                </h3>
                <p className="text-zinc-400 text-sm">
                  Sign in or create an account to start generating and saving your content.
                </p>
              </div>

              <div className="space-y-4">
                <button 
                  onClick={handleAuth}
                  className="w-full py-4 bg-[#FAFAFA] text-black font-bold rounded-xl hover:bg-emerald-500 hover:text-white transition-all flex items-center justify-center gap-2 shadow-lg active:scale-[0.98]"
                >
                  <LogIn className="w-5 h-5" />
                  Continue with Google
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Dashboard Modal */}
      <AnimatePresence>
        {showDashboard && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDashboard(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-6xl max-h-[90vh] bg-[#09090B] rounded-3xl p-6 sm:p-8 shadow-2xl border border-zinc-800 overflow-y-auto custom-scrollbar"
            >
              <button 
                onClick={() => setShowDashboard(false)}
                className="absolute top-6 right-6 p-2 text-zinc-500 hover:text-[#FAFAFA] bg-zinc-900 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mb-8">
                <h3 className="text-3xl font-bold mb-2 text-[#FAFAFA]">My Content Drafts</h3>
                <p className="text-zinc-400">
                  Manage your generated content and past ideas.
                </p>
              </div>

              {savedPosts.length === 0 ? (
                <div className="text-center py-20 bg-zinc-900 border border-zinc-800 rounded-2xl">
                  <BookOpen className="w-12 h-12 text-zinc-500 mx-auto mb-4" />
                  <p className="text-lg text-zinc-500">You haven't saved any drafts yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedPosts.map((post) => (
                    <div key={post.id} className="group relative bg-zinc-900 rounded-2xl p-6 border border-zinc-800 hover:border-emerald-500/50 transition-colors">
                      <button 
                        onClick={() => deletePost(post.id!)}
                        className="absolute top-4 right-4 p-2 opacity-0 group-hover:opacity-100 transition-opacity text-zinc-500 hover:text-red-500 bg-zinc-800 rounded-lg shadow-sm"
                        title="Delete draft"
                      >
                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                      </button>
                      
                      <div className="flex items-center gap-2 mb-3">
                        <span className="px-2 py-1 text-[10px] font-bold tracking-widest uppercase bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-md">
                          {post.type?.toUpperCase() || "POST"}
                        </span>
                        <span className="text-xs text-zinc-500">
                           {post.createdAt?.toDate ? new Date(post.createdAt.toDate()).toLocaleDateString() : 'Just now'}
                        </span>
                      </div>
                      <h4 className="text-xl font-bold mb-2 line-clamp-1 text-[#FAFAFA]">{post.title}</h4>
                      <p className="text-zinc-500 text-sm mb-4 line-clamp-2">
                        {post.topic}
                      </p>
                      
                      <button 
                        onClick={() => {
                          setResult(post);
                          setShowDashboard(false);
                          setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
                        }}
                        className="w-full flex justify-center py-2 bg-[#FAFAFA] text-black text-sm font-bold border border-zinc-800 rounded-lg hover:bg-emerald-500 hover:text-white transition-all"
                      >
                        Open Draft
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="h-16 px-8 flex items-center justify-center border-t border-zinc-800/50 flex items-center shrink-0">
        <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-widest">
          © 2026 Creator Infrastructure. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
