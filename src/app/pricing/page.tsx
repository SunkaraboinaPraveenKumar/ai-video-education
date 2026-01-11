"use client";

import { PricingTable } from "@clerk/nextjs";
import { Header } from "@/components/Header";
import { Check, Sparkles, Zap, Crown } from "lucide-react";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <Header />
      
      <main className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              <span>Simple Pricing</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6">
              Choose Your{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                Learning Plan
              </span>
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Start free with 2 courses, or upgrade for unlimited AI-powered learning.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-white/10 p-8 shadow-lg">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-12 w-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <Zap className="h-6 w-6 text-slate-600 dark:text-slate-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Free</h3>
                  <p className="text-sm text-slate-500">Get started</p>
                </div>
              </div>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-slate-900 dark:text-white">$0</span>
                <span className="text-slate-500">/forever</span>
              </div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span>Up to 2 courses</span>
                </li>
                <li className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span>AI-generated content</span>
                </li>
                <li className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span>Basic video playback</span>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl p-8 shadow-2xl shadow-blue-500/20 relative overflow-hidden">
              <div className="absolute top-4 right-4 px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white text-xs font-medium">
                Popular
              </div>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center">
                  <Crown className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Monthly</h3>
                  <p className="text-sm text-white/70">Unlimited learning</p>
                </div>
              </div>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-white">$9.99</span>
                <span className="text-white/70">/month</span>
              </div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-white">
                  <Check className="h-5 w-5 text-white flex-shrink-0" />
                  <span>Unlimited courses</span>
                </li>
                <li className="flex items-center gap-3 text-white">
                  <Check className="h-5 w-5 text-white flex-shrink-0" />
                  <span>Videos up to 5 minutes</span>
                </li>
                <li className="flex items-center gap-3 text-white">
                  <Check className="h-5 w-5 text-white flex-shrink-0" />
                  <span>Priority AI generation</span>
                </li>
                <li className="flex items-center gap-3 text-white">
                  <Check className="h-5 w-5 text-white flex-shrink-0" />
                  <span>Premium voiceovers</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-white/10 p-8 shadow-lg">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">
              Subscribe Now
            </h2>
            <div className="max-w-3xl mx-auto" style={{ minHeight: "400px" }}>
              <PricingTable />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
