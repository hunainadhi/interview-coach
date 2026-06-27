"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Briefcase, Building2, FileText, User } from "lucide-react";

interface JobSetupFormProps {
  onSubmit: (data: {
    company: string;
    jobTitle: string;
    jobDescription: string;
    resume?: string;
  }) => void;
  isLoading: boolean;
  loadingStep?: string;
}

export function JobSetupForm({ onSubmit, isLoading, loadingStep }: JobSetupFormProps) {
  const [company, setCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [resume, setResume] = useState("");
  const [showResume, setShowResume] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company || !jobTitle || jobDescription.length < 50) return;
    onSubmit({ company, jobTitle, jobDescription, resume: resume || undefined });
  };

  return (
    <Card padding="lg" className="w-full max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Prepare for Your Interview</h1>
        <p className="text-gray-500 mt-2">
          Enter the job details and we&apos;ll create a personalized interview preparation plan
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <Building2 className="w-4 h-4" />
            Company Name
          </label>
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. Google, Stripe, Airbnb"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder:text-gray-400"
            required
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <Briefcase className="w-4 h-4" />
            Job Title
          </label>
          <input
            type="text"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            placeholder="e.g. Senior Software Engineer, Product Manager"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder:text-gray-400"
            required
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <FileText className="w-4 h-4" />
            Job Description
          </label>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the full job description here (minimum 50 characters)..."
            rows={8}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder:text-gray-400 resize-y"
            required
            minLength={50}
            disabled={isLoading}
          />
          <p className="text-xs text-gray-400 mt-1">
            {jobDescription.length}/50 characters minimum
          </p>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowResume(!showResume)}
            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
            disabled={isLoading}
          >
            <User className="w-4 h-4" />
            {showResume ? "Hide resume field" : "Add your resume (optional)"}
          </button>

          {showResume && (
            <textarea
              value={resume}
              onChange={(e) => setResume(e.target.value)}
              placeholder="Paste your resume here for personalized interview questions..."
              rows={6}
              className="w-full mt-3 px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder:text-gray-400 resize-y"
              disabled={isLoading}
            />
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isLoading || !company || !jobTitle || jobDescription.length < 50}
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              {loadingStep || "Processing..."}
            </span>
          ) : (
            "Start Preparation"
          )}
        </Button>
      </form>
    </Card>
  );
}
