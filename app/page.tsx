"use client";

import React, { useState, useRef, DragEvent } from "react";

type PredictionResult = {
  prediction: string;
  probabilities: Record<string, number>;
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [plot, setPlot] = useState("");
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const handleFileChange = (selectedFile: File | null) => {
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please upload an image file");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10MB");
      return;
    }

    setFile(selectedFile);
    setError(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    handleFileChange(droppedFile);
  };

  const handleRemoveImage = () => {
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!file || !plot.trim()) {
      setError("Please upload a poster and enter a plot synopsis");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("plot", plot);

    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Failed to get prediction from API");
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to get prediction. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const sortedProbabilities = result
    ? Object.entries(result.probabilities).sort(([, a], [, b]) => b - a)
    : [];

  return (
    <div className="min-h-screen cyber-bg flex items-center justify-center p-4 sm:p-6 lg:p-8 relative">
      {/* Grid Pattern Overlay */}
      <div className="grid-pattern" />

      {/* Scan Line Effect */}
      <div className="scan-line" />

      <div className="w-full max-w-7xl relative z-10">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-14 animate-fadeIn">
          <div className="inline-block mb-4">
            <div className="text-6xl sm:text-7xl lg:text-8xl mb-2">🎬</div>
          </div>
          <h1 className="cyber-title text-4xl sm:text-5xl lg:text-7xl mb-4 sm:mb-6">
            MOVIE GENRE CLASSIFIER
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-gray-300 max-w-3xl mx-auto font-light px-4" style={{ color: 'var(--text-secondary)' }}>
            <span className="neon-text">AI-POWERED</span> genre prediction using advanced CLIP & BERT neural networks
          </p>
          <div className="mt-4 flex items-center justify-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" style={{ boxShadow: '0 0 10px var(--cyan-bright)' }}></div>
            <span>SYSTEM ONLINE</span>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Input Section */}
          <div className="space-y-6 animate-slideIn">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Image Upload Card */}
              <div className="neon-card p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-blue-600" style={{ boxShadow: '0 0 10px var(--blue-neon)' }}></div>
                  <label className="text-sm font-bold neon-text uppercase tracking-wider">
                    Upload Poster
                  </label>
                </div>

                {!preview ? (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`cyber-upload ${isDragging ? "dragging" : ""}`}
                  >
                    <div className="space-y-4">
                      <div className="text-6xl sm:text-7xl">🎞️</div>
                      <div>
                        <p className="font-semibold text-base sm:text-lg" style={{ color: 'var(--text-primary)' }}>
                          DROP IMAGE HERE
                        </p>
                        <p className="text-xs sm:text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
                          or click to browse • JPG, PNG, WebP (max 10MB)
                        </p>
                      </div>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </div>
                ) : (
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
                    <img
                      src={preview}
                      alt="Poster preview"
                      className="relative w-full h-80 object-cover rounded-2xl border-2 border-cyan-400/30"
                      style={{ boxShadow: '0 0 30px rgba(0, 212, 255, 0.3)' }}
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute top-3 right-3 bg-red-500 hover:bg-red-600 text-white rounded-lg p-2.5 opacity-0 group-hover:opacity-100 transition-all duration-200 font-bold text-xs uppercase"
                      style={{ boxShadow: '0 0 20px rgba(239, 68, 68, 0.5)' }}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>

              {/* Plot Input Card */}
              <div className="neon-card p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-blue-600" style={{ boxShadow: '0 0 10px var(--blue-neon)' }}></div>
                  <label className="text-sm font-bold neon-text uppercase tracking-wider">
                    Plot Synopsis
                  </label>
                </div>
                <textarea
                  placeholder="Enter the movie plot or synopsis here..."
                  value={plot}
                  onChange={(e) => setPlot(e.target.value)}
                  className="cyber-input w-full h-40 resize-none"
                  maxLength={1000}
                />
                <div className="flex justify-between items-center mt-3 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  <span>💡 More details = Better accuracy</span>
                  <span className="neon-text font-bold">{plot.length}/1000</span>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="neon-card p-4 border-red-500/50 animate-fadeIn" style={{ background: 'rgba(239, 68, 68, 0.1)' }}>
                  <div className="flex items-center gap-3 text-red-400">
                    <span className="text-2xl">⚠️</span>
                    <span className="font-semibold text-sm">{error}</span>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || !file || !plot.trim()}
                className="cyber-btn w-full text-base sm:text-lg relative z-10"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-3">
                    <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    ANALYZING...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <span>▶</span>
                    <span>PREDICT GENRE</span>
                  </span>
                )}
              </button>
            </form>
          </div>

          {/* Results Section */}
          <div className="animate-slideIn" style={{ animationDelay: "0.15s" }}>
            {loading && (
              <div className="neon-card p-8">
                <div className="space-y-4">
                  <div className="h-8 rounded animate-pulse" style={{ background: 'rgba(0, 212, 255, 0.1)' }} />
                  <div className="h-4 rounded w-3/4 animate-pulse" style={{ background: 'rgba(0, 212, 255, 0.1)' }} />
                  <div className="space-y-3 mt-6">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="h-12 rounded animate-pulse" style={{ background: 'rgba(0, 212, 255, 0.1)' }} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!loading && result && (
              <div className="neon-card p-8 animate-fadeIn">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-1 h-8 bg-gradient-to-b from-cyan-400 to-blue-600" style={{ boxShadow: '0 0 10px var(--blue-neon)' }}></div>
                  <h2 className="text-2xl sm:text-3xl font-black neon-text uppercase tracking-wide">
                    Results
                  </h2>
                </div>

                <div className="mb-6 p-4 rounded-lg" style={{ background: 'rgba(0, 212, 255, 0.05)', border: '1px solid rgba(0, 212, 255, 0.2)' }}>
                  <p className="text-sm mb-1" style={{ color: 'var(--text-muted)' }}>TOP PREDICTION</p>
                  <p className="text-2xl font-black neon-text uppercase tracking-wider">
                    {result.prediction}
                  </p>
                </div>

                <div className="space-y-4">
                  {sortedProbabilities.map(([genre, prob], index) => {
                    const percentage = (prob * 100).toFixed(1);
                    const isTop = index === 0;

                    return (
                      <div
                        key={genre}
                        className="animate-slideIn"
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        <div className="flex justify-between items-center mb-2">
                          <span className={`font-bold text-sm uppercase tracking-wide ${isTop ? "neon-text" : ""}`} style={{ color: isTop ? undefined : 'var(--text-secondary)' }}>
                            {isTop && "► "}{genre}
                          </span>
                          <span className="font-black text-base" style={{ color: isTop ? 'var(--cyan-bright)' : 'var(--text-muted)' }}>
                            {percentage}%
                          </span>
                        </div>
                        <div className="cyber-progress">
                          <div
                            className="cyber-progress-fill"
                            style={{
                              width: `${percentage}%`,
                              opacity: isTop ? 1 : 0.6,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={() => {
                    setResult(null);
                    setFile(null);
                    setPreview(null);
                    setPlot("");
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="w-full mt-8 py-4 rounded-xl font-bold uppercase tracking-wide transition-all duration-300 text-sm border-2"
                  style={{
                    borderColor: 'rgba(0, 212, 255, 0.3)',
                    color: 'var(--blue-neon)',
                    background: 'rgba(0, 212, 255, 0.05)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--blue-neon)';
                    e.currentTarget.style.background = 'rgba(0, 212, 255, 0.1)';
                    e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 212, 255, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.3)';
                    e.currentTarget.style.background = 'rgba(0, 212, 255, 0.05)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  ↻ RESET & TRY AGAIN
                </button>
              </div>
            )}

            {!loading && !result && (
              <div className="neon-card p-12 text-center">
                <div className="text-7xl sm:text-8xl mb-6">🎭</div>
                <h3 className="text-xl sm:text-2xl font-bold mb-3 neon-text uppercase tracking-wider">
                  System Ready
                </h3>
                <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Upload a movie poster and enter the plot synopsis to receive AI-powered genre predictions with confidence scores
                </p>
                <div className="mt-6 flex items-center justify-center gap-2">
                  <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--cyan-bright)', boxShadow: '0 0 10px var(--cyan-bright)' }}></div>
                  <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--blue-electric)', boxShadow: '0 0 10px var(--blue-electric)', animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--purple-neon)', boxShadow: '0 0 10px var(--purple-neon)', animationDelay: '0.4s' }}></div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-xs sm:text-sm font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          <p>POWERED BY <span className="neon-text">OPENAI CLIP & BERT</span> • BUILT WITH NEXT.JS & FASTAPI</p>
        </div>
      </div>
    </div>
  );
}
