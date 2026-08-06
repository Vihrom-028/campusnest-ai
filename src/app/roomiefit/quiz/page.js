'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { QUESTIONNAIRE_STEPS } from '@/lib/mockData';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useSpeechRecognition, playSoundEffect } from '@/lib/audioVoice';
import {
  Sparkles,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sliders,
  Sun,
  Moon,
  Clock,
  VolumeX,
  Volume1,
  Volume2,
  Headphones,
  Users,
  Shield,
  Smile,
  Zap,
  Lock,
  Calendar,
  Leaf,
  Egg,
  Utensils,
  ShoppingBag,
  Key,
  Share2,
  Heart,
  CreditCard,
  DollarSign,
  TrendingUp,
  Slash,
  Compass,
  Coffee,
  Snowflake,
  Wind,
  MessageCircle,
  FileText,
  Home,
  Tv,
  MapPin,
  Cpu,
  Palette,
  Target,
  Globe,
  MessageSquare,
  Code,
  Gamepad2,
  Music,
  Dumbbell,
  Film,
  Activity,
  Check,
  Loader2,
  Mic,
  MicOff,
} from 'lucide-react';

const ICON_MAP = {
  Sun, Moon, Sparkles, Clock, VolumeX, Volume1, Volume2, Headphones, Users, Shield, Smile, Zap, Lock, Calendar, Leaf, Egg, Utensils, ShoppingBag, Key, Share2, Heart, CreditCard, DollarSign, TrendingUp, Slash, Compass, Coffee, Snowflake, Wind, MessageCircle, FileText, Home, Tv, MapPin, Cpu, Palette, Target, Globe, MessageSquare, Code, Gamepad2, Music, Dumbbell, Film, Activity, CheckCircle: CheckCircle2, Sliders,
};

export default function RoomieFitQuizPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReviewStep, setIsReviewStep] = useState(false);

  React.useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/roomiefit/quiz');
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3 text-emerald-500">
          <Loader2 className="w-8 h-8 animate-spin" />
          <span className="text-xs font-semibold text-slate-500">Loading student session...</span>
        </div>
      </div>
    );
  }

  const currentStep = QUESTIONNAIRE_STEPS[currentStepIndex];
  const progressPercent = Math.round(((currentStepIndex + 1) / QUESTIONNAIRE_STEPS.length) * 100);

  const handleSelectOption = (questionId, value, isMulti = false) => {
    if (isMulti) {
      const currentList = answers[questionId] || [];
      const updated = currentList.includes(value)
        ? currentList.filter((item) => item !== value)
        : [...currentList, value];
      setAnswers((prev) => ({ ...prev, [questionId]: updated }));
    } else {
      setAnswers((prev) => ({ ...prev, [questionId]: value }));
    }
  };

  const handleNext = () => {
    if (currentStepIndex < QUESTIONNAIRE_STEPS.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      setIsReviewStep(true);
    }
  };

  const handleBack = () => {
    if (isReviewStep) {
      setIsReviewStep(false);
    } else if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    setIsSubmitting(true);
    try {
      if (isSupabaseConfigured && supabase && user) {
        await supabase.from('roomiefit_responses').insert([
          {
            student_id: user.id,
            answers: answers,
          },
        ]);
      } else {
        localStorage.setItem('roomiefit_saved_answers', JSON.stringify(answers));
      }

      // Simulate Gemini AI Vector matching crunching
      setTimeout(() => {
        router.push('/roomiefit');
      }, 1500);
    } catch (err) {
      console.error('Error saving quiz responses:', err);
      router.push('/roomiefit');
    }
  };

  const handleVoiceResult = (transcript) => {
    if (!currentStep) return;
    const lower = transcript.toLowerCase();
    const matchedOpt = currentStep.options.find(
      (opt) =>
        opt.label.toLowerCase().includes(lower) ||
        lower.includes(opt.label.toLowerCase().split(' ')[0])
    );
    if (matchedOpt) {
      handleSelectOption(currentStep.id, matchedOpt.label, currentStep.type === 'multi');
      playSoundEffect('click');
    }
  };

  const { isListening, supported: voiceSupported, startListening, stopListening } =
    useSpeechRecognition(handleVoiceResult);

  return (
    <div className="min-h-[calc(100vh-8rem)] py-8 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Top Header */}
      <div className="text-center space-y-2 mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>RoomieFit AI Questionnaire</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Find Your Ideal Roommate Pair
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Answer {QUESTIONNAIRE_STEPS.length} questions to generate your multi-dimensional compatibility report.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8 space-y-2">
        <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span>{isReviewStep ? 'Review & Submit' : `Question ${currentStepIndex + 1} of ${QUESTIONNAIRE_STEPS.length}`}</span>
          <span className="text-emerald-600 dark:text-emerald-400">{isReviewStep ? '100%' : `${progressPercent}% Complete`}</span>
        </div>
        <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 transition-all duration-300 rounded-full"
            style={{ width: `${isReviewStep ? 100 : progressPercent}%` }}
          />
        </div>
      </div>

      {/* Loading Overlay when crunching vectors */}
      {isSubmitting ? (
        <Card className="p-12 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto animate-spin">
            <Loader2 className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Gemini AI Vector Matching Engine Active...
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Analyzing lifestyle dimensions, sleep schedules, and study preferences against engineering student profiles in Nagpur.
            </p>
          </div>
        </Card>
      ) : isReviewStep ? (
        /* Review & Summary Step */
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800/80 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Review Your Lifestyle Preferences
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Confirm your selections before generating roommate matches.
              </p>
            </div>
            <Badge variant="ai">Ready for AI Matching</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[50vh] overflow-y-auto pr-2">
            {QUESTIONNAIRE_STEPS.map((step, idx) => {
              const userAns = answers[step.id];
              return (
                <div
                  key={step.id}
                  onClick={() => {
                    setIsReviewStep(false);
                    setCurrentStepIndex(idx);
                  }}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:border-emerald-500/50 cursor-pointer transition-colors"
                >
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Q{idx + 1}: {step.question}
                  </span>
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1 block">
                    {Array.isArray(userAns) ? userAns.join(', ') || 'None selected' : userAns || 'Not answered'}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800/80">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="w-4 h-4" />
              Back to Questions
            </Button>

            <Button onClick={() => { playSoundEffect('success'); handleSubmitQuiz(); }} className="shadow-lg shadow-emerald-500/25">
              <Sparkles className="w-4 h-4" />
              Find My Roommate Matches
            </Button>
          </div>
        </Card>
      ) : (
        /* Question Step */
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Dimension {currentStepIndex + 1}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {currentStep.question}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {currentStep.subtitle}
              </p>
            </div>

            {/* Voice Input Microphone Button */}
            {voiceSupported && (
              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                className={`p-3 rounded-2xl border transition-all shrink-0 flex items-center gap-2 text-xs font-semibold ${
                  isListening
                    ? 'bg-rose-500 text-white border-rose-500 animate-pulse'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                }`}
                title={isListening ? 'Stop listening' : 'Speak to answer question'}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-4 h-4" />
                    <span>Listening...</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 text-emerald-500" />
                    <span>Voice Input</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {currentStep.options.map((opt) => {
              const IconComp = ICON_MAP[opt.icon] || CheckCircle2;
              const isMulti = currentStep.type === 'multi';
              const isSelected = isMulti
                ? (answers[currentStep.id] || []).includes(opt.label)
                : answers[currentStep.id] === opt.label;

              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => handleSelectOption(currentStep.id, opt.label, isMulti)}
                  className={`p-4 rounded-2xl border text-left transition-all duration-200 flex items-center justify-between ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100 font-semibold shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        isSelected
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>
                    <span className="text-xs sm:text-sm">{opt.label}</span>
                  </div>

                  {isSelected && <Check className="w-5 h-5 text-emerald-500 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Navigation Controls */}
          <div className="flex justify-between items-center pt-6 border-t border-slate-100 dark:border-slate-800/80">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStepIndex === 0}
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </Button>

            <Button
              onClick={handleNext}
              disabled={!answers[currentStep.id] || (Array.isArray(answers[currentStep.id]) && answers[currentStep.id].length === 0)}
            >
              {currentStepIndex === QUESTIONNAIRE_STEPS.length - 1 ? 'Review Answers' : 'Next Question'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
