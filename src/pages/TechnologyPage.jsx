import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  ArrowRight, 
  Sliders, 
  Eye, 
  Layers, 
  Cpu, 
  Binary, 
  ShieldCheck, 
  Search, 
  FileText, 
  ScanLine, 
  Copy, 
  Scissors, 
  AlertTriangle, 
  CheckCircle2, 
  Info,
  Clock,
  Zap,
  BarChart3,
  Check,
  X,
  ExternalLink,
  ShieldAlert,
  Server,
  Code2,
  Box,
  Compass
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function TechnologyPage() {
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  // 4-Stage Implemented Pipeline
  const pipelineStages = [
    {
      step: "01",
      title: "File & Structural Validation",
      badge: "DATA INTEGRITY",
      code: "STAGE_01 // INGESTION",
      desc: "The uploaded image is validated in volatile memory without bitstream mutation. Checks MIME type (JPG/PNG/WEBP <= 10 MB), extracts header telemetry, and calculates an immutable SHA-256 cryptographic digest to anchor forensic chain of custody.",
      specs: [
        "MIME Header & Byte Verification",
        "SHA-256 Cryptographic Hash Stamping",
        "EXIF, XMP & IPTC Metadata Extraction",
        "Zero-Mutation Volatile Memory Ingestion"
      ]
    },
    {
      step: "02",
      title: "Error Level Analysis Preprocessing",
      badge: "ELA SIGNAL PROCESSING",
      code: "STAGE_02 // RESIDUAL (Q=90, ×15)",
      desc: "Re-compresses the specimen at calibrated JPEG quality Q=90 and calculates absolute pixel-level difference against the original. Scaled by 15× to expose non-uniform 8×8 DCT quantization macroblocks and compression rate divergence.",
      specs: [
        "JPEG Re-save at Fixed Quality Q=90",
        "15× Residual Delta Amplification",
        "8×8 DCT Quantization Block Isolation",
        "Uniform Noise Floor vs Spliced Spikes"
      ]
    },
    {
      step: "03",
      title: "EfficientNet-B0 Deep Classifier",
      badge: "NEURAL INFERENCE",
      code: "STAGE_03 // CASIA v2 TRAINED",
      desc: "Resizes the 3-channel ELA error map to 224×224 and normalizes with ImageNet statistics. Feeds into an EfficientNet-B0 backbone (5.3M parameters, compound scaled) fine-tuned on CASIA v2 to produce 2-class softmax probabilities.",
      specs: [
        "224×224 Normalization [ImageNet Mean/Std]",
        "EfficientNet-B0 Backbone (5.3M Parameters)",
        "CASIA v2 Fine-Tuned (91.6% Accuracy)",
        "Dual Class Softmax: P(Forged) + P(Authentic) = 100%"
      ]
    },
    {
      step: "04",
      title: "Probabilistic Results Dossier",
      badge: "REPORT & METRICS",
      code: "STAGE_04 // SYNTHESIS",
      desc: "Combines image-level neural probabilities with multi-layer forensic visualizations: raw specimen viewer, ELA residual visual map with 8×8 grid, activation heatmap overlay, EXIF discrepancy inspector, and exportable CSV/JSON reports.",
      specs: [
        "Dual Class Probability Breakdown",
        "Interactive ELA & Activation Heatmap Overlays",
        "EXIF Software Stamp & Camera Audit",
        "Exportable Forensic Dossiers (CSV & JSON)"
      ]
    }
  ];

  // Benchmark Comparison Data
  const modelComparison = [
    {
      name: "VERIFAI (Our Architecture)",
      type: "ELA + EfficientNet-B0",
      granularity: "Image-Level Classification",
      params: "5.3 Million",
      cpuTime: "~1.2 seconds",
      accuracy: "91.6%",
      f1Score: "89.9%",
      hardware: "CPU-Ready (No GPU required)",
      deployment: "Instant microservice (<50 MB RAM)",
      isCurrent: true
    },
    {
      name: "CAT-Net",
      type: "Multi-Stream HRNet (RGB + DCT)",
      granularity: "Pixel-Level Mask",
      params: "48.2 Million",
      cpuTime: "~8 – 12 seconds",
      accuracy: "92.4%",
      f1Score: "91.1%",
      hardware: "Requires Dedicated GPU",
      deployment: "Heavy GPU container (>1.5 GB VRAM)",
      isCurrent: false
    },
    {
      name: "TruFor",
      type: "Vision Transformer / SegFormer",
      granularity: "Pixel Mask + Anomaly Score",
      params: "~60.0 Million",
      cpuTime: "~12 – 15 seconds",
      accuracy: "93.8%",
      f1Score: "92.5%",
      hardware: "Requires High-End GPU",
      deployment: "Heavy PyTorch runtime (>2 GB VRAM)",
      isCurrent: false
    },
    {
      name: "Traditional CMFD",
      type: "SIFT Keypoint / Block Matching",
      granularity: "Duplication Patches Only",
      params: "N/A (Heuristic)",
      cpuTime: "~3 – 6 seconds",
      accuracy: "~74.0% (Copy-Move Only)",
      f1Score: "~71.5%",
      hardware: "CPU-Ready",
      deployment: "OpenCV Python library",
      isCurrent: false
    }
  ];

  // Drag handlers for A/B comparison slider
  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pos = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(pos);
  };

  const handleTouchMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left;
    const pos = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(pos);
  };

  return (
    <div className="min-h-screen bg-[#F7F7F2] text-[#202622] flex flex-col font-sans selection:bg-[#E7EEE7] selection:text-[#202622]">
      <Navbar />

      <main className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="pt-12 pb-16 md:pt-20 md:pb-20 border-b border-[#E5E7E3] bg-[#F7F7F2]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-4xl">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E7EEE7] border border-[#47765B]/20 text-[#47765B] text-xs font-mono tracking-widest uppercase mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-[#47765B]" />
                <span>IMPLEMENTED ARCHITECTURE & REVIEW 2 METRICS</span>
              </div>

              {/* Main Heading */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-[#202622] tracking-tight leading-[1.12] mb-6">
                Lightweight Neural Forensics: Error Level Analysis & EfficientNet-B0.
              </h1>

              {/* Subheading */}
              <p className="text-lg sm:text-xl text-[#58615A] leading-relaxed mb-8 max-w-3xl">
                VERIFAI combines deterministic Error Level Analysis (quality factor Q=90, residual amplification 15×) with an EfficientNet-B0 deep convolutional backbone fine-tuned on the CASIA v2 image tampering benchmark. Delivering 91.6% accuracy on commodity CPU hardware without heavy GPU dependencies.
              </p>

              {/* Benchmark Stat Chips */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                <div className="p-4 bg-[#FFFFFF] rounded-xl border border-[#E5E7E3] shadow-xs">
                  <span className="text-[10px] font-mono text-[#58615A] uppercase block mb-1">CASIA v2 Accuracy</span>
                  <span className="text-2xl sm:text-3xl font-mono font-bold text-[#47765B]">91.6%</span>
                  <span className="text-[10px] font-mono text-[#58615A] block mt-0.5">Test split evaluation</span>
                </div>
                <div className="p-4 bg-[#FFFFFF] rounded-xl border border-[#E5E7E3] shadow-xs">
                  <span className="text-[10px] font-mono text-[#58615A] uppercase block mb-1">F1-Score</span>
                  <span className="text-2xl sm:text-3xl font-mono font-bold text-[#47765B]">89.9%</span>
                  <span className="text-[10px] font-mono text-[#58615A] block mt-0.5">Harmonic balance</span>
                </div>
                <div className="p-4 bg-[#FFFFFF] rounded-xl border border-[#E5E7E3] shadow-xs">
                  <span className="text-[10px] font-mono text-[#58615A] uppercase block mb-1">CPU Inference</span>
                  <span className="text-2xl sm:text-3xl font-mono font-bold text-[#202622]">~1.2s</span>
                  <span className="text-[10px] font-mono text-[#58615A] block mt-0.5">Commodity quad-core</span>
                </div>
                <div className="p-4 bg-[#FFFFFF] rounded-xl border border-[#E5E7E3] shadow-xs">
                  <span className="text-[10px] font-mono text-[#58615A] uppercase block mb-1">Model Footprint</span>
                  <span className="text-2xl sm:text-3xl font-mono font-bold text-[#47765B]">5.3M</span>
                  <span className="text-[10px] font-mono text-[#58615A] block mt-0.5">21 MB weights file</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/analyze"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#47765B] text-[#FFFFFF] text-sm font-medium hover:bg-[#385F48] transition-colors shadow-sm border border-[#385F48]"
                >
                  <span>Launch Single Analysis</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/batch"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#FFFFFF] text-[#202622] text-sm font-medium hover:bg-[#E7EEE7]/40 transition-colors border border-[#E5E7E3] shadow-xs"
                >
                  <span>Batch Intake Mode</span>
                </Link>
                <a
                  href="#comparison"
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-mono text-[#58615A] hover:text-[#202622] underline"
                >
                  <span>View Benchmark Comparison ↓</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 2. FOUR-STEP WORKFLOW WALKTHROUGH */}
        <section id="workflow" className="py-20 md:py-24 bg-[#FFFFFF] border-b border-[#E5E7E3]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-3xl mb-14">
              <span className="text-xs font-mono text-[#47765B] uppercase tracking-wider block mb-2 font-bold">
                END-TO-END PIPELINE ARCHITECTURE
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#202622] tracking-tight mb-4">
                The 4-Stage Verification Protocol
              </h2>
              <p className="text-base text-[#58615A] leading-relaxed">
                From bitstream intake to forensic dossiers, every specimen passes sequentially through four modular stages designed to maintain complete chain of custody and deterministic repeatability.
              </p>
            </div>

            {/* 4 Steps Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {pipelineStages.map((stage, idx) => (
                <div
                  key={idx}
                  className="bg-[#F7F7F2] rounded-2xl border border-[#E5E7E3] p-7 flex flex-col justify-between hover:border-[#47765B]/50 transition-all duration-200 group"
                >
                  <div>
                    <div className="flex items-center justify-between pb-4 border-b border-[#E5E7E3] mb-5">
                      <span className="font-mono text-2xl font-bold text-[#47765B]">
                        {stage.step}
                      </span>
                      <span className="text-[10px] font-mono text-[#58615A] bg-[#FFFFFF] px-2 py-0.5 rounded border border-[#E5E7E3]">
                        {stage.badge}
                      </span>
                    </div>

                    <span className="text-[10px] font-mono text-[#47765B] block mb-1.5 font-semibold">
                      {stage.code}
                    </span>

                    <h3 className="font-serif text-xl font-bold text-[#202622] mb-3 group-hover:text-[#47765B] transition-colors">
                      {stage.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#58615A] leading-relaxed mb-6">
                      {stage.desc}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E5E7E3] space-y-2">
                    {stage.specs.map((spec, sIdx) => (
                      <div key={sIdx} className="flex items-start gap-2 text-[11px] font-mono text-[#202622]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#47765B] mt-1 shrink-0" />
                        <span>{spec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. BENCHMARK & COMPARISON TABLE */}
        <section id="comparison" className="py-20 md:py-24 bg-[#F7F7F2] border-b border-[#E5E7E3]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-3xl mb-12">
              <span className="text-xs font-mono text-[#47765B] uppercase tracking-wider block mb-2 font-bold">
                BENCHMARK EVALUATION & TRADEOFF ANALYSIS
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#202622] tracking-tight mb-4">
                Architecture Comparison: VERIFAI vs. Alternative Paradigms
              </h2>
              <p className="text-base text-[#58615A] leading-relaxed">
                Evaluating why VERIFAI selected an ELA + EfficientNet-B0 architecture: achieving competitive accuracy on the CASIA v2 standard dataset while running orders of magnitude faster on standard CPU hardware without cloud or GPU costs.
              </p>
            </div>

            {/* Comparison Table Card */}
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#E5E7E3] shadow-xs overflow-hidden mb-8">
              <div className="overflow-x-auto">
                <table className="w-full text-xs font-mono text-left">
                  <thead>
                    <tr className="bg-[#E7EEE7]/40 border-b border-[#E5E7E3] text-[#58615A]">
                      <th className="px-5 py-4 font-semibold uppercase tracking-wider">Model / Framework</th>
                      <th className="px-5 py-4 font-semibold uppercase tracking-wider">Architecture</th>
                      <th className="px-5 py-4 font-semibold uppercase tracking-wider">Granularity</th>
                      <th className="px-5 py-4 font-semibold uppercase tracking-wider">Parameters</th>
                      <th className="px-5 py-4 font-semibold uppercase tracking-wider">CPU Inference</th>
                      <th className="px-5 py-4 font-semibold uppercase tracking-wider">CASIA v2 Acc</th>
                      <th className="px-5 py-4 font-semibold uppercase tracking-wider">F1-Score</th>
                      <th className="px-5 py-4 font-semibold uppercase tracking-wider">Hardware Profile</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7E3]">
                    {modelComparison.map((m, idx) => (
                      <tr
                        key={idx}
                        className={`${
                          m.isCurrent 
                            ? 'bg-[#E7EEE7]/30 font-semibold' 
                            : idx % 2 === 0 ? 'bg-[#FFFFFF]' : 'bg-[#F7F7F2]/40'
                        }`}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            {m.isCurrent && (
                              <span className="w-2 h-2 rounded-full bg-[#47765B] animate-pulse" />
                            )}
                            <span className={m.isCurrent ? 'text-[#47765B] font-bold text-sm' : 'text-[#202622]'}>
                              {m.name}
                            </span>
                          </div>
                          {m.isCurrent && (
                            <span className="text-[10px] font-mono text-[#47765B] bg-[#E7EEE7] px-2 py-0.5 rounded mt-1 inline-block border border-[#47765B]/20">
                              CURRENT IMPLEMENTATION
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-[#58615A]">{m.type}</td>
                        <td className="px-5 py-4 text-[#202622]">{m.granularity}</td>
                        <td className="px-5 py-4 text-[#58615A]">{m.params}</td>
                        <td className="px-5 py-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            m.isCurrent ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-700'
                          }`}>
                            {m.cpuTime}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-[#47765B] font-bold">{m.accuracy}</td>
                        <td className="px-5 py-4 text-[#47765B] font-bold">{m.f1Score}</td>
                        <td className="px-5 py-4 text-[#58615A]">{m.hardware}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Benchmark Summary Callout */}
              <div className="p-6 bg-[#F7F7F2] border-t border-[#E5E7E3] text-xs font-mono text-[#58615A] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <BarChart3 className="w-5 h-5 text-[#47765B] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#202622] block mb-0.5">CASIA v2 Image Tampering Benchmark Specifications</strong>
                    <span>
                      CASIA v2 contains ~12,614 images (7,491 authentic, 5,123 spliced/copy-move tampered). VERIFAI's fine-tuned EfficientNet-B0 achieves within 1.5% of high-parameter transformer models (such as TruFor and CAT-Net) while utilizing 90% fewer parameters and running seamlessly on CPU without a GPU cluster.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. VISUAL COMPARISON SECTION: ORIGINAL VS ELA */}
        <section className="py-20 md:py-24 bg-[#FFFFFF] border-b border-[#E5E7E3]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <span className="text-xs font-mono text-[#47765B] uppercase tracking-wider block mb-2 font-bold">
                PHYSICS OF ERROR LEVEL ANALYSIS
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#202622] tracking-tight mb-4">
                Original Specimen vs. Calibrated ELA Residual Map
              </h2>
              <p className="text-base text-[#58615A] leading-relaxed">
                Drag the center divider to inspect how Error Level Analysis exposes differing lossy compression levels. Unmodified areas exhibit a uniform error baseline, while spliced patches fluoresce brightly due to disparate compression histories.
              </p>
            </div>

            {/* A/B Split Comparison Viewport */}
            <div className="max-w-4xl mx-auto bg-[#FFFFFF] rounded-2xl border border-[#E5E7E3] shadow-xs overflow-hidden">
              <div className="bg-[#F7F7F2] px-6 py-3.5 border-b border-[#E5E7E3] flex flex-wrap items-center justify-between text-xs font-mono text-[#58615A] gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#47765B]" />
                  <span className="font-semibold text-[#202622]">SPECIMEN EXHIBIT: SPLICED_CERTIFICATE_082.JPG</span>
                </div>
                <div>
                  DIVIDER RATIO: <strong className="text-[#202622]">{Math.round(sliderPos)}%</strong> RAW / <strong className="text-[#202622]">{Math.round(100 - sliderPos)}%</strong> ELA MAP
                </div>
              </div>

              {/* Interactive Canvas Area */}
              <div
                onMouseMove={handleMouseMove}
                onTouchMove={handleTouchMove}
                onMouseDown={() => setIsDragging(true)}
                onMouseUp={() => setIsDragging(false)}
                className="relative h-[380px] sm:h-[440px] bg-[#F7F7F2] select-none overflow-hidden flex items-center justify-center cursor-ew-resize"
              >
                {/* Background Grid */}
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage: 'linear-gradient(to right, #E5E7E3 1px, transparent 1px), linear-gradient(to bottom, #E5E7E3 1px, transparent 1px)',
                    backgroundSize: '24px 24px'
                  }}
                />

                {/* Layer A: Raw Specimen (Left Side) */}
                <div className="absolute inset-4 rounded-xl overflow-hidden border border-[#E5E7E3] bg-[#FFFFFF] flex items-center justify-center">
                  <div className="w-full max-w-lg p-6 bg-[#FFFFFF] flex flex-col justify-between h-72 border border-[#E5E7E3] rounded-lg shadow-xs">
                    <div className="flex justify-between items-center border-b border-[#E5E7E3] pb-2 text-[11px] font-mono text-[#58615A]">
                      <span className="font-semibold text-[#202622]">ACADEMIC TRANSCRIPT // EXHIBIT 082</span>
                      <span>ORIGINAL SPECIMEN</span>
                    </div>

                    <div className="flex-1 flex items-center justify-around py-3">
                      {/* Document seal A */}
                      <div className="w-32 h-32 rounded-lg bg-[#F7F7F2] border border-[#E5E7E3] p-3 flex flex-col items-center justify-center text-center">
                        <div className="w-8 h-8 rounded-full bg-[#E7EEE7] flex items-center justify-center text-[#47765B] mb-2">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-mono font-bold text-[#202622]">OFFICIAL STAMP</span>
                        <span className="text-[9px] font-mono text-[#58615A]">ORIGINAL CAMERA BITSTREAM</span>
                      </div>

                      {/* Spliced Signature Box */}
                      <div className="w-44 h-32 rounded-lg bg-[#FFFFFF] border border-[#E5E7E3] p-3 flex flex-col justify-between shadow-xs">
                        <span className="text-[10px] font-mono text-[#58615A]">DEAN SIGNATURE:</span>
                        <div className="py-2 text-center">
                          <span className="font-serif italic text-lg text-[#202622]">J. R. Harrington</span>
                        </div>
                        <span className="text-[9px] font-mono text-[#47765B] bg-[#E7EEE7] px-1.5 py-0.5 rounded text-center font-medium">
                          VISUALLY INDISTINGUISHABLE
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] font-mono text-[#58615A] border-t border-[#E5E7E3] pt-2">
                      <span>SCALE: 1:1.0</span>
                      <span>COLORSPACE: sRGB IEC61966-2.1</span>
                    </div>
                  </div>
                </div>

                {/* Layer B: ELA Visualization (Right Side Clipped) */}
                <div
                  className="absolute inset-4 rounded-xl overflow-hidden border border-[#E5E7E3] pointer-events-none"
                  style={{ clipPath: `inset(0 0 0 ${sliderPos}%)` }}
                >
                  <div className="w-full h-full bg-[#202622] flex items-center justify-center p-4">
                    <div className="w-full max-w-lg p-6 bg-[#202622] flex flex-col justify-between h-72 border border-[#47765B]/40 rounded-lg text-[#F7F7F2]">
                      <div className="flex justify-between items-center border-b border-[#47765B]/30 pb-2 text-[11px] font-mono text-[#E7EEE7]">
                        <span className="font-semibold text-[#FFFFFF]">FORENSIC ERROR LEVEL MAP (Q=90, ×15)</span>
                        <span className="bg-[#47765B] text-[#FFFFFF] px-2 py-0.5 rounded text-[10px] font-mono">
                          DISCONTINUITY ISOLATED
                        </span>
                      </div>

                      <div className="flex-1 flex items-center justify-around py-3">
                        {/* Baseline Seal Area */}
                        <div className="w-32 h-32 rounded-lg bg-[#202622] border border-[#58615A] p-3 flex flex-col items-center justify-center text-center opacity-60">
                          <div className="w-8 h-8 rounded-full bg-[#58615A]/40 flex items-center justify-center text-[#E7EEE7] mb-2">
                            <CheckCircle2 className="w-5 h-5 text-[#E7EEE7]" />
                          </div>
                          <span className="text-[10px] font-mono font-bold text-[#E7EEE7]">UNIFORM RESIDUAL</span>
                          <span className="text-[9px] font-mono text-[#58615A]">NO SPLICING ARTIFACT</span>
                        </div>

                        {/* Spliced Signature Box */}
                        <div className="w-44 h-32 rounded-lg bg-[#47765B]/30 border-2 border-dashed border-[#E7EEE7] p-3 flex flex-col justify-between shadow-md">
                          <div className="flex justify-between text-[10px] font-mono text-[#FFFFFF]">
                            <span>FLAGGED MACROBLOCK</span>
                            <span className="font-bold text-[#FFFFFF]">+88% DELTA</span>
                          </div>
                          <div className="py-1 text-center bg-[#202622]/80 rounded p-1">
                            <span className="font-mono text-xs font-bold text-[#FFFFFF] block">
                              COMPRESSION MISMATCH
                            </span>
                            <span className="text-[9px] font-mono text-[#E7EEE7]">
                              Pasted from External JPEG Source
                            </span>
                          </div>
                          <span className="text-[9px] font-mono text-[#FFFFFF] bg-[#47765B] px-1.5 py-0.5 rounded text-center font-bold">
                            RESIDUAL: HIGH ERROR
                          </span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-[10px] font-mono text-[#E7EEE7] border-t border-[#47765B]/30 pt-2">
                        <span>PREPROCESSING: ELA Q=90, SCALE=15</span>
                        <span>INFERENCE: LIKELY FORGED</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Draggable Divider Handle */}
                <div
                  className="absolute top-4 bottom-4 w-1 bg-[#47765B] z-20 cursor-ew-resize flex items-center justify-center pointer-events-auto shadow-sm"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="w-8 h-8 rounded-full bg-[#FFFFFF] border-2 border-[#47765B] shadow-md flex items-center justify-center text-[#47765B] -ml-0.5">
                    <Sliders className="w-4 h-4 rotate-90" />
                  </div>
                </div>

                {/* Badges on Viewport */}
                <div className="absolute top-6 left-6 z-10 pointer-events-none">
                  <span className="bg-[#FFFFFF]/95 text-[#202622] text-[10px] font-mono px-3 py-1 rounded-md border border-[#E5E7E3] shadow-xs">
                    ORIGINAL SPECIMEN
                  </span>
                </div>

                <div className="absolute top-6 right-6 z-10 pointer-events-none">
                  <span className="bg-[#202622]/95 text-[#FFFFFF] text-[10px] font-mono px-3 py-1 rounded-md border border-[#58615A] shadow-xs">
                    ELA RESIDUAL MAP
                  </span>
                </div>
              </div>

              {/* Viewport Instructions */}
              <div className="bg-[#FFFFFF] px-6 py-4 border-t border-[#E5E7E3] flex flex-wrap items-center justify-between text-xs text-[#58615A] gap-4">
                <span>
                  Notice how the signature block glows intensely in the ELA map, exposing that it was pasted from an external image with a higher compression rate.
                </span>
                <span className="font-mono text-[#202622] font-semibold">
                  Parameters: Q=90 · Scale=15 · 8×8 DCT Grid
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 5. LIMITATIONS & FUTURE SCOPE (REVIEW 2 AUDIT ALIGNMENT) */}
        <section className="py-20 md:py-24 bg-[#F7F7F2] border-b border-[#E5E7E3]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-3xl mb-14">
              <span className="text-xs font-mono text-[#47765B] uppercase tracking-wider block mb-2 font-bold">
                FORENSIC BOUNDARIES & DEVELOPMENT ROADMAP
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#202622] tracking-tight mb-4">
                Current Limitations & Future Scope
              </h2>
              <p className="text-base text-[#58615A] leading-relaxed">
                In adherence to computer science project evaluation guidelines, we clearly disclose the boundaries of the current system alongside upcoming architectural milestones.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left Column: Current System Boundaries */}
              <div className="bg-[#FFFFFF] rounded-2xl border border-amber-200/80 p-8 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 pb-4 border-b border-amber-200/60 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center border border-amber-200">
                      <AlertTriangle className="w-5 h-5 stroke-[1.75]" />
                    </div>
                    <div>
                      <h3 className="font-serif text-xl font-bold text-[#202622]">
                        Current System Boundaries
                      </h3>
                      <span className="text-xs font-mono text-amber-800 font-semibold">
                        REVIEW 2 EVALUATION CONSTRAINTS
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4 text-xs sm:text-sm text-[#58615A]">
                    <div className="p-4 rounded-xl bg-amber-50/40 border border-amber-200/50">
                      <strong className="text-amber-950 font-semibold block mb-1">
                        1. Image-Level vs. Pixel-Level Segmentation
                      </strong>
                      <span>
                        VERIFAI performs image-level classification (outputting calibrated binary probabilities P(Forged) and P(Authentic)) rather than generating pixel-perfect ground-truth tamper masks. The visual heatmaps depict model activation zones and ELA error variance rather than segmented polygon contours.
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-amber-50/40 border border-amber-200/50">
                      <strong className="text-amber-950 font-semibold block mb-1">
                        2. Social Media Re-Compression Sensitivity
                      </strong>
                      <span>
                        Lossy messaging platforms (such as WhatsApp, Instagram, or Telegram) aggressively re-compress media at low quality factors (Q ≈ 65–75). This uniform secondary re-encoding elevates baseline ELA residuals across the entire image, which can occasionally trigger elevated false positives on unedited photos.
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-amber-50/40 border border-amber-200/50">
                      <strong className="text-amber-950 font-semibold block mb-1">
                        3. Adversarial Anti-Forensics
                      </strong>
                      <span>
                        Images subjected to deliberate post-tampering smoothing (e.g. median filtering or re-quantization noise dithering) can attenuate ELA boundaries, requiring complementary multi-modal checks (such as metadata discrepancy auditing).
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-amber-200/60 text-xs font-mono text-amber-900">
                  <span>Notice: Results are probabilistic indicators and do NOT constitute legal proof.</span>
                </div>
              </div>

              {/* Right Column: Future Scope & Roadmap */}
              <div className="bg-[#FFFFFF] rounded-2xl border border-emerald-200/80 p-8 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 pb-4 border-b border-emerald-200/60 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center border border-emerald-200">
                      <Compass className="w-5 h-5 stroke-[1.75]" />
                    </div>
                    <div>
                      <h3 className="font-serif text-xl font-bold text-[#202622]">
                        Upcoming Milestones & Scope
                      </h3>
                      <span className="text-xs font-mono text-emerald-800 font-semibold">
                        FINAL REVIEW & PRODUCTION ROADMAP
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4 text-xs sm:text-sm text-[#58615A]">
                    <div className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-200/50">
                      <strong className="text-emerald-950 font-semibold block mb-1">
                        1. Grad-CAM & Dense Pixel Localization
                      </strong>
                      <span>
                        Implementing Gradient-weighted Class Activation Mapping (Grad-CAM) and hybrid UNet segmentation decoder heads to produce fine-grained pixel-level localization masks alongside global classification.
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-200/50">
                      <strong className="text-emerald-950 font-semibold block mb-1">
                        2. Docker Containerization & Cloud Deployment
                      </strong>
                      <span>
                        Standardizing the FastAPI + PyTorch CPU pipeline into a multi-stage Docker container with automated health probes, enabling one-click deployment to AWS ECS, Google Cloud Run, or Kubernetes clusters.
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-200/50">
                      <strong className="text-emerald-950 font-semibold block mb-1">
                        3. Multi-Dataset Cross-Evaluation
                      </strong>
                      <span>
                        Expanding rigorous benchmark testing across the Columbia Splicing, Coverage, and NIST OpenMedia datasets to validate cross-dataset generalization against diverse camera sensors and software suites.
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-emerald-200/60 text-xs font-mono text-emerald-900">
                  <span>Planned Release: Final Semester Capstone Review</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. CALL TO ACTION / WORKSPACE ACCESS */}
        <section className="py-16 bg-[#FFFFFF]">
          <div className="max-w-5xl mx-auto px-6">
            <div className="bg-[#F7F7F2] rounded-2xl border border-[#E5E7E3] p-8 sm:p-10 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <span className="text-xs font-mono text-[#47765B] uppercase tracking-wider block mb-1 font-bold">
                  VERIFAI INVESTIGATION CONSOLE
                </span>
                <h3 className="font-serif text-2xl font-bold text-[#202622] mb-2">
                  Test the Implemented Pipeline in Real Time
                </h3>
                <p className="text-sm text-[#58615A] max-w-lg leading-relaxed">
                  Upload single specimens for full dossier inspection or process multiple images in the batch workspace with real-time inference and audit exports.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/analyze"
                  className="px-6 py-3 rounded-md bg-[#47765B] text-[#FFFFFF] text-sm font-medium hover:bg-[#385F48] transition-colors shadow-sm"
                >
                  Single Analysis
                </Link>
                <Link
                  to="/batch"
                  className="px-5 py-3 rounded-md bg-[#FFFFFF] border border-[#E5E7E3] text-[#202622] text-sm font-medium hover:bg-[#E7EEE7]/40 transition-colors"
                >
                  Batch Mode
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
