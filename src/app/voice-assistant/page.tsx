'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  Mic,
  MicOff,
  Sparkles,
  PhoneCall,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Send,
  RefreshCw,
  FileCheck
} from 'lucide-react';
import Call112Modal from '@/components/Call112Modal';
import type { ParsedEmergencyVoiceReport } from '@/lib/rakshak2-data';

function subscribeNoop() {
  return () => {};
}

function getSpeechSnapshot(): boolean {
  const win = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

function getSpeechServerSnapshot(): boolean {
  return true;
}

export default function VoiceAssistantPage() {
  const speechSupported = useSyncExternalStore(
    subscribeNoop,
    getSpeechSnapshot,
    getSpeechServerSnapshot
  );

  const [voiceLang, setVoiceLang] = useState<'hi-IN' | 'en-IN'>('hi-IN');
  const [isListening, setIsListening] = useState(false);
  const [recognitionObj, setRecognitionObj] = useState<unknown>(null);
  const [transcript, setTranscript] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState('');
  const [parsed, setParsed] = useState<ParsedEmergencyVoiceReport | null>(null);

  // Editable review fields
  const [reportType, setReportType] = useState<'civic' | 'accident'>('civic');
  const [category, setCategory] = useState('');
  const [urgency, setUrgency] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [city, setCity] = useState('Jaipur');
  const [stateName, setStateName] = useState('Rajasthan');
  const [address, setAddress] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [confirmChecked, setConfirmChecked] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [callModalOpen, setCallModalOpen] = useState(false);

  const examples = [
    'Mansarovar Jaipur mein ek road accident hua hai',
    'C-Scheme Subhash Marg par bijli ka taar spark kar raha hai',
    'Connaught Place New Delhi mein streetlights band hain',
    'Bandra West Mumbai mein water pipe leak ho raha hai'
  ];

  const analyzeTranscript = async (textToAnalyze: string) => {
    const clean = textToAnalyze.trim();
    if (clean.length < 4) {
      setParseError('Please speak or enter at least a short sentence describing the incident.');
      return;
    }

    setParsing(true);
    setParseError('');
    setSubmittedId(null);

    try {
      const res = await fetch('/api/voice-parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: clean })
      });
      const json = await res.json();
      if (!json.success || !json.data) {
        setParseError(json.error || 'Could not extract structured incident details.');
        return;
      }

      const d = json.data as ParsedEmergencyVoiceReport;
      setParsed(d);
      setReportType(d.reportType);
      setCategory(d.category);
      setUrgency(d.urgency);
      setCity(d.city);
      setStateName(d.state);
      setAddress(d.address);
      setTitle(d.title);
      setDescription(d.description);
      setConfirmChecked(false);
    } catch {
      setParseError('Network error while analyzing speech input.');
    } finally {
      setParsing(false);
    }
  };

  const startListening = () => {
    if (!speechSupported) return;
    setParseError('');
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = voiceLang;
      recognition.continuous = false;
      recognition.interimResults = true;

      let latest = '';
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        let combined = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          combined += event.results[i][0].transcript;
        }
        latest = combined;
        setTranscript(combined);
      };

      recognition.onerror = () => {
        setIsListening(false);
        setParseError('Microphone capture failed or permission denied. You can type your message below.');
      };

      recognition.onend = () => {
        setIsListening(false);
        if (latest.trim().length >= 4) {
          analyzeTranscript(latest);
        }
      };

      recognition.start();
      setRecognitionObj(recognition);
      setIsListening(true);
    } catch {
      setIsListening(false);
      setParseError('Unable to initialize browser speech recognition.');
    }
  };

  const stopListening = () => {
    if (recognitionObj) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (recognitionObj as any).stop();
    }
    setIsListening(false);
  };

  const handleConfirmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!confirmChecked) {
      setSubmitError('Please check the confirmation box to verify these extracted details.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: reportType,
          category,
          title,
          description,
          location: {
            address,
            city,
            state: stateName
          },
          urgency,
          reporterName: reporterName.trim() || 'Voice Assistant Citizen',
          reporterPhone: reporterPhone.trim() || undefined,
          sourceChannel: 'voice'
        })
      });

      const data = await res.json();
      if (data.success && data.data?.id) {
        setSubmittedId(data.data.id);
      } else {
        setSubmitError(data.error || 'Failed to submit report.');
      }
    } catch {
      setSubmitError('Network error while submitting report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-400">
                <Sparkles className="w-4 h-4" />
                RAKSHAK 2.0 • AI Emergency Voice Assistant
              </span>
              <h1 className="text-2xl sm:text-4xl font-black">
                Bolkar Batao (बोलकर बताओ) Voice Reporting
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Describe an emergency or civic hazard naturally in Hindi, English, or Hinglish. RAKSHAK extracts location, category, and severity into a reviewable report.
              </p>
            </div>
            <button
              onClick={() => setCallModalOpen(true)}
              className="shrink-0 bg-red-600 hover:bg-red-700 text-white font-black py-3.5 px-5 rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-red-600/30"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Immediate Danger? Call 112</span>
            </button>
          </div>

          <div className="mt-4 p-3 rounded-xl bg-red-950/50 border border-red-800/70 text-xs text-red-200 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>
              <strong>Safety Guarantee:</strong> AI only prepares your structured report draft for review. It <strong>never</strong> independently dispatches ambulances, police, or fire units. Dial 112 for life-threatening emergencies.
            </span>
          </div>
        </div>

        {/* Voice Capture Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-extrabold text-lg text-slate-900 dark:text-white">
              1. Speak or Type Naturally
            </h2>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs">
              <button
                type="button"
                onClick={() => setVoiceLang('hi-IN')}
                className={`px-3 py-1.5 rounded-lg font-bold ${
                  voiceLang === 'hi-IN'
                    ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                हिंदी / Hinglish
              </button>
              <button
                type="button"
                onClick={() => setVoiceLang('en-IN')}
                className={`px-3 py-1.5 rounded-lg font-bold ${
                  voiceLang === 'en-IN'
                    ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                English (India)
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-slate-950 text-white border border-slate-800 space-y-4">
            {speechSupported ? (
              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                className={`p-6 rounded-full shadow-2xl transition transform active:scale-95 ${
                  isListening
                    ? 'bg-red-600 hover:bg-red-700 animate-pulse'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                }`}
                aria-label={isListening ? 'Stop voice recording' : 'Start voice recording'}
              >
                {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
              </button>
            ) : (
              <div className="text-xs text-amber-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <span>Browser speech recognition unavailable. Type your statement below.</span>
              </div>
            )}

            <p className="text-xs text-slate-300 text-center">
              {isListening
                ? 'Listening... Speak clearly (e.g. "Mansarovar Jaipur mein ek road accident hua hai")'
                : 'Tap the microphone to speak, or type/select a phrase below.'}
            </p>

            <div className="w-full flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder='e.g. "Mansarovar Jaipur mein ek road accident hua hai"'
                className="flex-1 bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-xl px-4 py-3 text-sm text-white outline-none"
              />
              <button
                type="button"
                onClick={() => analyzeTranscript(transcript)}
                disabled={parsing || !transcript.trim()}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold px-5 py-3 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2"
              >
                {parsing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>Extract Details</span>
              </button>
            </div>

            <div className="w-full flex flex-wrap gap-2 pt-1">
              {examples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => {
                    setTranscript(ex);
                    analyzeTranscript(ex);
                  }}
                  className="text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1 rounded-full border border-slate-700"
                >
                  &ldquo;{ex}&rdquo;
                </button>
              ))}
            </div>
          </div>

          {parseError && (
            <div className="p-3 bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-800 rounded-xl text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}
        </div>

        {/* Review & Confirm Extracted Report */}
        {parsed && !submittedId && (
          <form
            onSubmit={handleConfirmSubmit}
            className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border-2 border-indigo-500/40 shadow-lg space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider">
                  2. Review &amp; Confirm Before Submission
                </span>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  Prepared {reportType === 'accident' ? 'Accident Emergency' : 'Civic'} Report Draft
                </h2>
              </div>
              <span
                className={`text-xs font-black uppercase px-3 py-1 rounded-full ${
                  urgency === 'critical'
                    ? 'bg-red-600 text-white'
                    : urgency === 'high'
                    ? 'bg-orange-500 text-white'
                    : 'bg-amber-400 text-slate-950'
                }`}
              >
                {urgency} Priority
              </span>
            </div>

            {parsed.requires112Banner && (
              <div className="p-4 rounded-2xl bg-red-600 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="text-xs">
                  <strong className="block text-sm">Emergency Detected — Dial 112 First if Anyone Is Hurt</strong>
                  <span>Submitting this record logs the incident on RAKSHAK; it does not dispatch emergency vehicles.</span>
                </div>
                <a
                  href="tel:112"
                  className="shrink-0 bg-white text-red-700 font-black px-4 py-2 rounded-xl text-xs flex items-center gap-1.5"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call 112 Now</span>
                </a>
              </div>
            )}

            <p className="text-xs text-slate-500 dark:text-slate-400">{parsed.confidenceNote}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Report Type</label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value as 'civic' | 'accident')}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 outline-none"
                >
                  <option value="civic">Civic Problem</option>
                  <option value="accident">Road Accident / Emergency</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Urgency</label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as 'low' | 'medium' | 'high' | 'critical')}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 outline-none"
                >
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Detected Category</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Report Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  <MapPin className="w-3.5 h-3.5 inline mr-1 text-red-500" />
                  Location / Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Your Name (Optional)</label>
                <input
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="Citizen Reporter"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Phone (Optional)</label>
                <input
                  type="tel"
                  value={reporterPhone}
                  onChange={(e) => setReporterPhone(e.target.value)}
                  placeholder="+91-98XXXXXXXX"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 outline-none"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={confirmChecked}
                onChange={(e) => setConfirmChecked(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I have reviewed the AI-extracted location, category, and incident description, and confirm they are accurate to the best of my knowledge.
              </span>
            </label>

            {submitError && (
              <div className="p-3 bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-800 rounded-xl text-xs text-red-700 dark:text-red-300">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3.5 px-6 rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg"
            >
              {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Confirm &amp; Submit Voice Report</span>
            </button>
          </form>
        )}

        {/* Confirmation Screen */}
        {submittedId && (
          <div className="bg-emerald-950/40 border-2 border-emerald-500 rounded-3xl p-6 sm:p-8 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              Report Submitted Successfully
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Your Reference ID is <code className="font-mono font-black text-amber-500 text-base">{submittedId}</code>
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href={`/track?id=${submittedId}`}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2"
              >
                <FileCheck className="w-4 h-4" />
                <span>Track Live Status</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSubmittedId(null);
                  setParsed(null);
                  setTranscript('');
                }}
                className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs"
              >
                File Another Voice Report
              </button>
            </div>
          </div>
        )}
      </div>

      <Call112Modal isOpen={callModalOpen} onClose={() => setCallModalOpen(false)} />
    </div>
  );
}
