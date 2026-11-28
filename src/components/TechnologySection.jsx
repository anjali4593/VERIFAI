import React from 'react';
import { Layers, Cpu, ShieldCheck, FileCheck, Check, ArrowRight, Zap, Database, BarChart3, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TechnologySection() {
  const pipelineStages = [
    {
      step: "01",
      title: "Structural & File Validation",
      code: "STAGE_01 // INTAKE",
      tag: "Data Integrity",
      desc: "Validates binary headers, MIME signatures (JPG/PNG/WEBP <= 10MB), and computes an immutable SHA-256 cryptographic digest in volatile memory without modifying the original bitstream.",
      badge: "Zero-Mutation Ingestion"
    },
    {
      step: "02",
      title: "Error Level Analysis (ELA)",
      code: "STAGE_02 // RESIDUAL",
      tag: "Q=90, Scale=15",
      desc: "Re-compresses the image at calibrated JPEG quality Q=90 and amplifies absolute pixel residuals by 15x to expose non-uniform DCT quantization macroblocks and spliced compression histories.",
      badge: "8×8 Block Variance"
    },
    {
      step: "03",
      title: "EfficientNet-B0 Classifier",
      code: "STAGE_03 // INFERENCE",
      tag: "CASIA v2 Fine-Tuned",
      desc: "Normalizes the 224×224 ELA tensor with ImageNet parameters and feeds it into an EfficientNet-B0 convolutional network. Evaluates compound scaled feature maps to output a 2-class softmax probability.",
      badge: "5.3M Params · 91.6% Acc"
    },
    {
      step: "04",
      title: "Probabilistic Results Dossier",
      code: "STAGE_04 // AUDIT",
      tag: "Multi-Modal Inspector",
      desc: "Synthesizes image-level confidence scores, dual class probabilities P(Forged)/P(Authentic), interactive ELA visual maps, and EXIF metadata telemetry into exportable audit dossiers.",
      badge: "Exportable Audit Trail"
    }
  ];

  const benchmarkStats = [
    { label: "CASIA v2 Benchmark Accuracy", value: "91.6%", icon: ShieldCheck, color: "#47765B" },
    { label: "F1-Score on Test Split", value: "89.9%", icon: BarChart3, color: "#47765B" },
    { label: "Average Inference Latency", value: "~1.2s", icon: Clock, color: "#202622" },
    { label: "Hardware Requirement", value: "CPU-Ready", icon: Zap, color: "#47765B" },
  ];

  return (
    <section id="technology" className="py-24 bg-[#F7F7F2] border-b border-[#E5E7E3]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#E7EEE7] text-[#47765B] text-xs font-mono tracking-widest uppercase mb-4 border border-[#47765B]/20">
              <span className="w-1.5 h-1.5 rounded-full bg-[#47765B]" />
              <span>Implemented Architecture · Review 2</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#202622] tracking-tight">
              4-Stage Forensic Pipeline & Neural Verification
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#58615A] max-w-md leading-relaxed">
            VERIFAI combines deterministic Error Level Analysis (Q=90, scale=15) with an EfficientNet-B0 deep convolutional backbone trained on the CASIA v2 image tampering benchmark.
          </p>
        </div>

        {/* Evaluation Metric Banner */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {benchmarkStats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="p-5 bg-[#FFFFFF] rounded-xl border border-[#E5E7E3] shadow-xs">
                <div className="flex items-center justify-between text-[#58615A] mb-2">
                  <span className="text-[10px] font-mono uppercase font-semibold">{stat.label}</span>
                  <Icon className="w-4 h-4 text-[#47765B]" />
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-bold" style={{ color: stat.color }}>
                  {stat.value}
                </div>
              </div>
            );
          })}
        </div>

        {/* 4-Stage Pipeline Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pipelineStages.map((stage, idx) => (
            <div 
              key={idx}
              className="bg-[#FFFFFF] rounded-xl border border-[#E5E7E3] p-8 transition-all duration-200 hover:border-[#47765B]/50 hover:shadow-xs group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-bold text-[#47765B] bg-[#E7EEE7] px-2 py-0.5 rounded">
                      {stage.step}
                    </span>
                    <span className="text-xs font-mono text-[#47765B] font-semibold">
                      {stage.code}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-[#58615A] bg-[#F7F7F2] px-2.5 py-0.5 rounded border border-[#E5E7E3]">
                    {stage.tag}
                  </span>
                </div>

                <h3 className="font-serif text-2xl font-bold text-[#202622] mb-3 group-hover:text-[#47765B] transition-colors">
                  {stage.title}
                </h3>

                <p className="text-sm text-[#58615A] leading-relaxed mb-6">
                  {stage.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E5E7E3] flex items-center justify-between text-xs font-mono text-[#58615A]">
                <span>Feature: <strong className="text-[#202622]">{stage.badge}</strong></span>
                <span className="text-[#47765B] font-medium flex items-center gap-1">
                  <span>Operational</span>
                  <Check className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Callout Strip */}
        <div className="mt-12 bg-[#FFFFFF] rounded-xl border border-[#E5E7E3] p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs">
          <div>
            <h4 className="font-serif text-xl font-bold text-[#202622] mb-1">
              Want to review the complete benchmark & architecture comparison?
            </h4>
            <p className="text-sm text-[#58615A]">
              Explore the full CASIA v2 evaluation breakdown, model trade-off comparison with CAT-Net/TruFor, and current boundaries.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/technology"
              className="px-5 py-3 rounded-md bg-[#FFFFFF] border border-[#E5E7E3] text-[#202622] text-sm font-medium hover:bg-[#E7EEE7]/40 transition-colors"
            >
              View Full Architecture Specs
            </Link>
            <Link
              to="/analyze"
              className="px-6 py-3 rounded-md bg-[#47765B] text-[#FFFFFF] text-sm font-medium hover:bg-[#385F48] transition-colors shadow-sm"
            >
              Test Live Model
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
