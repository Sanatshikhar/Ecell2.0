import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import PocketBase from "pocketbase";
import defaultPb from "../../lib/pocketbase";
import "./IdeathonRegistration.css";

const COLLECTION_NAME = process.env.REACT_APP_IDEATHON_COLLECTION || "ideathon_registrations";
const pb = (process.env.REACT_APP_DB_URL && process.env.REACT_APP_DB_URL.trim())
  ? new PocketBase(process.env.REACT_APP_DB_URL.trim())
  : defaultPb;

const BRANCH_OPTIONS = [
  "Computer Science and Engineering (CSE)",
  "CSE with AI & Machine Learning",
  "CSE with Data Science",
  "Computer Science & Information Technology (CSIT)",
  "Information Technology (IT)",
  "Electronics & Communication Engineering (ECE)",
  "Electrical & Electronics Engineering (EEE)",
  "Civil Engineering",
  "Mechanical Engineering",
  "Biotechnology",
  "Management (BBA / MBA)",
  "Pharmaceutical Sciences",
  "Other"
];

const YEAR_OPTIONS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Postgraduate / Masters"
];

const TRACK_CARDS = [
  {
    id: "ai-ml",
    title: "AI & Machine Learning",
    desc: "Models, Vision & Autonomous Agents",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <rect height="16" rx="2" width="16" x="4" y="4"></rect>
        <rect height="6" width="6" x="9" y="9"></rect>
        <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"></path>
      </svg>
    )
  },
  {
    id: "fintech-web3",
    title: "FinTech & Web3",
    desc: "Payments, DeFi & Decentralized Systems",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <rect height="14" rx="2" width="20" x="2" y="5"></rect>
        <line x1="2" x2="22" y1="10" y2="10"></line>
      </svg>
    )
  },
  {
    id: "healthcare",
    title: "Digital Healthcare",
    desc: "Smart Diagnostics & Clinical Care",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
      </svg>
    )
  },
  {
    id: "edtech",
    title: "Education Tech",
    desc: "Personalized Learning & Systems",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"></path>
        <path d="M6 6h10M6 10h10"></path>
      </svg>
    )
  },
  {
    id: "sustainability",
    title: "Climate & Eco",
    desc: "Clean Tech & Renewable Grid Systems",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path>
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path>
      </svg>
    )
  },
  {
    id: "open-innovation",
    title: "Open Innovation",
    desc: "Cross-Disciplinary & High Social Impact",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="2" x2="22" y1="12" y2="12"></line>
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10z"></path>
      </svg>
    )
  }
];

const SUGGESTED_TECHS = [
  "Python", "React", "Node.js", "Solidity", "PyTorch", "Flutter", "FastAPI", "Docker", "TailwindCSS", "Next.js"
];

export default function IdeathonRegistration() {
  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "registration" | "tracks" | "schedule"
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [referenceId, setReferenceId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    // Step 1: Personal
    fullName: "",
    email: "",
    phone: "",
    college: "ITER, Siksha 'O' Anusandhan",
    studentId: "",
    branch: "",
    yearOfStudy: "3rd Year",

    // Step 2: Team
    participationType: "team", // "team" | "individual"
    teamName: "",
    teammates: [
      { name: "", email: "" }
    ],

    // Step 3: Idea
    ideaTitle: "",
    problemStatement: "",
    proposedSolution: "",
    domain: "Climate & Eco",
    technologies: "Python, React",

    // Step 4: Experience
    githubUrl: "",
    linkedinUrl: "",
    priorExperience: "",

    // Step 5: Confirm
    agreeTerms: true,
    receiveUpdates: true
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const originalTitle = document.title;
    document.title = "IDEATHON 2026 | Innovation & Entrepreneurship Cell";
    window.scrollTo({ top: 0, behavior: "smooth" });
    return () => {
      document.title = originalTitle;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleTeammateChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.teammates];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, teammates: updated };
    });
  };

  const addTeammate = () => {
    if (formData.teammates.length >= 3) return; // Lead + 3 = max 4
    setFormData((prev) => ({
      ...prev,
      teammates: [...prev.teammates, { name: "", email: "" }]
    }));
  };

  const removeTeammate = (index) => {
    setFormData((prev) => {
      const updated = prev.teammates.filter((_, i) => i !== index);
      return { ...prev, teammates: updated };
    });
  };

  const toggleTechnology = (tech) => {
    const currentList = formData.technologies
      ? formData.technologies.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    let updated;
    if (currentList.includes(tech)) {
      updated = currentList.filter((t) => t !== tech);
    } else {
      updated = [...currentList, tech];
    }
    setFormData((prev) => ({ ...prev, technologies: updated.join(", ") }));
  };

  const validateStep = (step) => {
    const errs = {};

    if (step === 1) {
      if (!formData.fullName.trim()) errs.fullName = "Full name is required.";
      if (!formData.email.trim()) {
        errs.email = "Email address is required.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        errs.email = "Please enter a valid email address.";
      }
      if (!formData.phone.trim()) {
        errs.phone = "Phone number is required.";
      } else if (!/^[0-9+\s-]{10,14}$/.test(formData.phone.trim())) {
        errs.phone = "Please enter a valid 10-digit phone number.";
      }
      if (!formData.college.trim()) errs.college = "College/university name is required.";
      if (!formData.studentId.trim()) errs.studentId = "Registration / Student ID is required.";
      if (!formData.branch) errs.branch = "Please select your department/branch.";
      if (!formData.yearOfStudy) errs.yearOfStudy = "Please select your year of study.";
    }

    if (step === 2) {
      if (formData.participationType === "team") {
        if (!formData.teamName.trim()) errs.teamName = "Team name is required for squad participation.";
        formData.teammates.forEach((tm, idx) => {
          if (tm.name.trim() && !tm.email.trim()) {
            errs[`teammate_${idx}_email`] = `Teammate #${idx + 1} email is required.`;
          } else if (tm.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tm.email.trim())) {
            errs[`teammate_${idx}_email`] = `Teammate #${idx + 1} email is invalid.`;
          }
        });
      }
    }

    if (step === 3) {
      if (!formData.ideaTitle.trim()) errs.ideaTitle = "Project title is required.";
      if (!formData.problemStatement.trim()) {
        errs.problemStatement = "Please summarize the core problem statement.";
      } else if (formData.problemStatement.trim().length < 15) {
        errs.problemStatement = "Problem statement should be at least 15 characters.";
      }
      if (!formData.proposedSolution.trim()) {
        errs.proposedSolution = "Please describe your proposed solution.";
      } else if (formData.proposedSolution.trim().length < 15) {
        errs.proposedSolution = "Proposed solution should be at least 15 characters.";
      }
      if (!formData.domain) errs.domain = "Please select a hackathon track.";
    }

    if (step === 4) {
      if (formData.githubUrl.trim() && !/^https?:\/\//i.test(formData.githubUrl.trim())) {
        errs.githubUrl = "Please include http:// or https:// in the GitHub link.";
      }
      if (formData.linkedinUrl.trim() && !/^https?:\/\//i.test(formData.linkedinUrl.trim())) {
        errs.linkedinUrl = "Please include http:// or https:// in the LinkedIn link.";
      }
    }

    if (step === 5) {
      if (!formData.agreeTerms) {
        errs.agreeTerms = "You must confirm that your team submission is authentic and original.";
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const goToNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 5));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goToPrevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!validateStep(5)) return;

    setIsSubmitting(true);
    setErrorMessage("");

    const generatedRef = `IDEA-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const submissionPayload = {
      referenceId: generatedRef,
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      college: formData.college.trim(),
      studentId: formData.studentId.trim(),
      branch: formData.branch,
      yearOfStudy: formData.yearOfStudy,
      participationType: formData.participationType,
      teamName: formData.participationType === "team" ? formData.teamName.trim() : "Solo",
      teammates: formData.participationType === "team" ? JSON.stringify(formData.teammates.filter(t => t.name.trim())) : "[]",
      ideaTitle: formData.ideaTitle.trim(),
      problemStatement: formData.problemStatement.trim(),
      proposedSolution: formData.proposedSolution.trim(),
      domain: formData.domain,
      technologies: formData.technologies.trim(),
      githubUrl: formData.githubUrl.trim(),
      linkedinUrl: formData.linkedinUrl.trim(),
      priorExperience: formData.priorExperience.trim(),
      receiveUpdates: formData.receiveUpdates,
      submittedAt: new Date().toISOString()
    };

    try {
      try {
        await pb.collection(COLLECTION_NAME).create(submissionPayload);
      } catch (pbErr) {
        console.warn("PocketBase primary collection create error, attempting fallback:", pbErr);
        try {
          const fallbackData = {
            name: formData.fullName.trim(),
            email: formData.email.trim(),
            phone: formData.phone.trim(),
            college: formData.college.trim(),
            branch: formData.branch,
            team: formData.domain || "Ideathon",
            comments: `[Ideathon Ref: ${generatedRef}] Team: ${formData.teamName || "Solo"}, Title: ${formData.ideaTitle}`
          };
          await pb.collection("registrations").create(fallbackData);
        } catch (innerErr) {
          console.warn("Fallback collection also not reachable:", innerErr);
        }
      }

      // Local storage backup
      const localBackups = JSON.parse(localStorage.getItem("ecell_ideathon_registrations") || "[]");
      localBackups.push(submissionPayload);
      localStorage.setItem("ecell_ideathon_registrations", JSON.stringify(localBackups));

      setReferenceId(generatedRef);
      setSubmissionSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Submission failed:", err);
      setErrorMessage("Something went wrong while submitting. Please try again or reach out to the E-Cell team.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const startRegistrationFromOverview = () => {
    setActiveTab("registration");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="ideathon-stitch-root">
      {/* Ambient Floating Bokeh and Mesh Background */}
      <div className="ambient-decorations">
        <div className="absolute -top-32 -left-28 w-96 h-96 rounded-full bg-gradient-to-tr from-[#6d28d9]/15 via-[#8b5cf6]/20 to-transparent blur-[85px] anim-glow" />
        <div className="absolute top-[35%] -right-28 w-[400px] h-[400px] rounded-full bg-gradient-to-bl from-[#a855f7]/15 via-[#d9c8f3]/35 to-transparent blur-[90px] anim-glow" style={{ animationDelay: "-3s" }} />
        <div className="absolute top-[70%] -left-20 w-80 h-80 rounded-full bg-gradient-to-br from-[#6d28d9]/10 via-[#c4b5fd]/25 to-transparent blur-[80px] anim-glow" style={{ animationDelay: "-5s" }} />
        
        {/* Soft 3D-like Lavender Bokeh Spheres */}
        <div className="bokeh-sphere-1 anim-float-1" />
        <div className="bokeh-sphere-2 anim-float-2" />
        <div className="bokeh-sphere-3 anim-float-3" />

        {/* Micro Sparkles */}
        <div className="absolute top-44 left-8 text-purple-600/40 anim-twinkle">
          <svg fill="currentColor" height="18" viewBox="0 0 24 24" width="18">
            <path d="M12 0L14.4 9.6L24 12L14.4 14.4L12 24L9.6 14.4L0 12L9.6 9.6L12 0Z" />
          </svg>
        </div>
        <div className="absolute top-[60%] right-8 text-[#8b5cf6]/50 anim-twinkle" style={{ animationDelay: "-2s" }}>
          <svg fill="currentColor" height="15" viewBox="0 0 24 24" width="15">
            <path d="M12 0L14.4 9.6L24 12L14.4 14.4L12 24L9.6 14.4L0 12L9.6 9.6L12 0Z" />
          </svg>
        </div>
      </div>

      {/* Top Header */}
      <header className="stitch-header">
        <div className="stitch-header-inner">
          <Link to="/" className="flex items-center gap-3 no-underline">
            <div className="w-9 h-9 rounded-xl bg-white border border-[#d9c8f3] p-1 flex items-center justify-center shadow-sm shrink-0 overflow-hidden">
              <img
                src={process.env.PUBLIC_URL + "/iec-logo.png"}
                alt="IEC Logo"
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/ecell-logo.jpg";
                }}
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-space text-[15px] leading-tight font-extrabold tracking-tight bg-gradient-to-r from-[#6d28d9] via-[#8b5cf6] to-[#6d28d9] bg-clip-text text-transparent uppercase">
                IDEATHON
              </span>
              <span className="text-[10px] text-[#625875] font-medium tracking-tight truncate">
                Innovation &amp; Entrepreneurship Cell
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-[#ede4ff] border border-[#d9c8f3] text-[11px] font-space font-semibold text-[#6d28d9]">
              ITER • SOA
            </span>
            <Link
              to="/"
              className="w-8 h-8 rounded-full bg-[#6d28d9] text-white flex items-center justify-center shadow-sm hover:opacity-90 transition-opacity"
              title="Return to Home"
            >
              <span className="material-symbols-outlined text-[17px]">home</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-xl mx-auto pt-20 pb-36 px-4 relative z-10 flex flex-col gap-5">
        {/* VIEW 1: OVERVIEW & LANDING */}
        {activeTab === "overview" && (
          <>
            {/* Banner Section */}
            <section className="w-full pt-1">
              <div className="w-full overflow-hidden rounded-3xl border border-[#d9c8f3]/80 shadow-[0_8px_24px_rgba(109,40,217,0.08)] bg-white/70">
                <img
                  src={process.env.PUBLIC_URL + "/banner.png"}
                  alt="Innovation and Entrepreneurship Cell Ideathon Banner"
                  className="w-full h-auto object-cover block"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/banner.png";
                  }}
                />
              </div>
            </section>

            {/* Hero Lockup */}
            <section className="relative flex flex-col items-center text-center px-2 py-2">
              <h1 className="font-syne text-[36px] sm:text-[42px] leading-[1.1] uppercase font-extrabold bg-gradient-to-br from-[#281b3c] via-[#5300b7] to-[#8b5cf6] bg-clip-text text-transparent tracking-tight">
                IDEATHON 2026
              </h1>
              <p className="font-space text-[16px] text-[#281b3c] font-bold tracking-tight mt-1.5 max-w-xs">
                Transform Your Ideas Into Impact
              </p>
              <p className="text-[13px] text-[#625875] leading-relaxed mt-1 max-w-sm">
                Ideate, build, and pitch solutions that matter. Two-part showcase on 03.12.26 at E-113 — 5 minutes per team.
              </p>
            </section>

            {/* Quick Info 2x2 Grid */}
            <section className="w-full flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="stitch-card p-3.5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#ede4ff] border border-[#d9c8f3]/60 flex items-center justify-center text-[#6d28d9] shrink-0">
                    <span className="material-symbols-outlined text-[19px]">calendar_today</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-space text-[10px] text-[#625875] uppercase tracking-wider font-semibold">Date &amp; Venue</span>
                    <span className="font-syne text-[#281b3c] font-bold text-[13px] truncate">03.12.26 (E-113)</span>
                  </div>
                </div>

                <div className="stitch-card p-3.5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#ede4ff] border border-[#d9c8f3]/60 flex items-center justify-center text-[#8b5cf6] shrink-0">
                    <span className="material-symbols-outlined text-[19px]">view_agenda</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-space text-[10px] text-[#625875] uppercase tracking-wider font-semibold">Format</span>
                    <span className="font-syne text-[#281b3c] font-bold text-[12.5px] leading-tight">Two parts, by class timing</span>
                  </div>
                </div>

                <div className="stitch-card p-3.5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#ede4ff] border border-[#d9c8f3]/60 flex items-center justify-center text-[#6d28d9] shrink-0">
                    <span className="material-symbols-outlined text-[19px]">timer</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-space text-[10px] text-[#625875] uppercase tracking-wider font-semibold">Presentation Time</span>
                    <span className="font-syne text-[#281b3c] font-bold text-[13px] truncate">5 minutes per team</span>
                  </div>
                </div>

                <div className="stitch-card p-3.5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#ede4ff] border border-[#d9c8f3]/60 flex items-center justify-center text-[#8b5cf6] shrink-0">
                    <span className="material-symbols-outlined text-[19px]">emoji_events</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-space text-[10px] text-[#625875] uppercase tracking-wider font-semibold">Results</span>
                    <span className="font-syne text-[#281b3c] font-bold text-[12.5px] leading-tight">End of Part 2</span>
                  </div>
                </div>
              </div>

              {/* Session Allocation & Results Callout */}
              <div className="stitch-card p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-space text-[10px] font-bold uppercase tracking-wider text-[#6d28d9] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px]">schedule</span>
                    Session Allocation by Class Timing
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#ede4ff] border border-[#d9c8f3] text-[10px] font-space font-bold text-[#6d28d9]">
                    ITER, SOA • E-113
                  </span>
                </div>
                <p className="text-[12px] text-[#625875] leading-relaxed">
                  Classes run in two sessions (<strong className="text-[#281b3c]">8:00 AM–1:00 PM</strong> and <strong className="text-[#281b3c]">1:50–6:50 PM</strong>). Students with evening classes attend <strong className="text-[#281b3c]">Part 1 (morning)</strong>; students with morning classes attend <strong className="text-[#281b3c]">Part 2 (afternoon)</strong>.
                </p>
                <div className="pt-2 border-t border-[#d9c8f3]/60 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#625875] flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-[#6d28d9]">campaign</span>
                    Results declared at the end of Part 2
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("schedule");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="font-space font-bold text-[#6d28d9] hover:underline bg-transparent border-none cursor-pointer p-0"
                  >
                    View Schedule →
                  </button>
                </div>
              </div>
            </section>

            {/* 5-Step Express Pathway */}
            <section className="flex flex-col w-full mt-2">
              <div className="flex items-end justify-between mb-3">
                <div>
                  <span className="font-space text-[#6d28d9] uppercase tracking-widest font-bold text-[10px]">
                    Application Blueprint
                  </span>
                  <h3 className="font-syne text-[18px] text-[#281b3c] font-bold tracking-tight">
                    5-Step Express Pathway
                  </h3>
                </div>
              </div>

              <div className="relative flex flex-col space-y-2.5">
                <div className="stepper-trail-line" />

                {[
                  { step: "01", title: "Personal Information", desc: "Registration ID, Department & Academic Year credentials.", num: 1 },
                  { step: "02", title: "Team Formation", desc: "Register solo or assemble a squad of up to 4 innovators.", num: 2 },
                  { step: "03", title: "Your Pitch", desc: "Target domain track, core problem statement & tech solution.", num: 3 },
                  { step: "04", title: "Credentials & Links", desc: "GitHub profiles, portfolio links & past project highlights.", num: 4 },
                  { step: "05", title: "Review & Ref ID", desc: "Instant verification & generate your unique Applicant Pass.", num: 5 },
                ].map((item) => (
                  <div key={item.step} className="relative z-10 p-3.5 rounded-2xl bg-white/90 backdrop-blur-sm border border-[#d9c8f3] shadow-sm flex items-start gap-3.5">
                    <div className="w-7 h-7 rounded-full bg-[#6d28d9] text-white flex items-center justify-center font-space text-xs font-bold shrink-0 shadow-md shadow-[#6d28d9]/25">
                      {item.num}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="font-syne text-[13px] text-[#281b3c] font-bold">{item.title}</h4>
                        <span className="font-space text-[10px] text-[#6d28d9] font-semibold uppercase tracking-wider">
                          Step {item.step}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#625875] mt-0.5 leading-snug">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Perks Section */}
            <section className="flex flex-col w-full mt-2">
              <div className="mb-3">
                <span className="font-space text-[#6d28d9] uppercase tracking-widest font-bold text-[10px]">
                  Why Join The Sprint
                </span>
                <h3 className="font-syne text-[18px] text-[#281b3c] font-bold tracking-tight">
                  Perks That Accelerate You
                </h3>
              </div>

              <div className="space-y-3">
                <div className="stitch-card p-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-[#ede4ff] border border-[#d9c8f3]/60 flex items-center justify-center text-[#6d28d9] shrink-0">
                      <span className="material-symbols-outlined text-[22px]">psychology</span>
                    </div>
                    <div>
                      <h4 className="font-syne text-[#281b3c] font-bold text-[14px]">Direct Tech Mentorship</h4>
                      <p className="text-[12px] text-[#625875] mt-1 leading-relaxed">
                        1-on-1 office hours with senior engineers, founders, and product designers ready to debug architecture and polish pitches.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="stitch-card p-3.5 flex flex-col justify-between">
                    <div className="w-9 h-9 rounded-xl bg-[#ede4ff] border border-[#d9c8f3]/60 flex items-center justify-center text-[#6d28d9] mb-2">
                      <span className="material-symbols-outlined text-[20px]">emoji_events</span>
                    </div>
                    <div>
                      <h5 className="font-syne text-[13px] text-[#281b3c] font-bold">Grand Pool</h5>
                      <p className="text-[11px] text-[#625875] mt-0.5">Cash bounties &amp; pro dev credits</p>
                    </div>
                  </div>

                  <div className="stitch-card p-3.5 flex flex-col justify-between">
                    <div className="w-9 h-9 rounded-xl bg-[#ede4ff] border border-[#d9c8f3]/60 flex items-center justify-center text-[#8b5cf6] mb-2">
                      <span className="material-symbols-outlined text-[20px]">rocket_launch</span>
                    </div>
                    <div>
                      <h5 className="font-syne text-[13px] text-[#281b3c] font-bold">Fast-Track</h5>
                      <p className="text-[11px] text-[#625875] mt-0.5">Direct entry to college incubator</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Motivational Quote Callout */}
            <div className="p-3.5 rounded-2xl bg-white/80 backdrop-blur-sm border border-[#d9c8f3] flex items-center gap-3 shadow-sm mt-1">
              <div className="w-9 h-9 rounded-xl bg-[#ede4ff] flex items-center justify-center text-[#6d28d9] shrink-0">
                <span className="material-symbols-outlined text-[20px]">tips_and_updates</span>
              </div>
              <p className="text-[12px] text-[#281b3c] font-medium italic leading-snug">
                "Pitch your boldest intuition. Five minutes on stage to turn a spark into lasting impact."
              </p>
            </div>
          </>
        )}

        {/* VIEW 2: MULTI-STEP REGISTRATION FORM */}
        {activeTab === "registration" && (
          <div className="flex flex-col gap-5 w-full">
            {/* Step Progress Milestone Indicator */}
            <div className="stitch-card p-3.5 flex items-center justify-between">
              {[
                { n: 1, label: "Profile" },
                { n: 2, label: "Team" },
                { n: 3, label: "Idea" },
                { n: 4, label: "Links" },
                { n: 5, label: "Review" }
              ].map((s) => (
                <button
                  key={s.n}
                  type="button"
                  onClick={() => s.n < currentStep && setCurrentStep(s.n)}
                  className={`flex items-center gap-1.5 transition-all bg-transparent border-none ${
                    currentStep === s.n
                      ? "text-[#6d28d9] font-bold"
                      : currentStep > s.n
                      ? "text-[#8b5cf6] font-semibold cursor-pointer"
                      : "text-[#7b7486] font-medium"
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full text-[10px] font-space flex items-center justify-center font-bold ${
                      currentStep === s.n
                        ? "bg-[#6d28d9] text-white shadow-sm"
                        : currentStep > s.n
                        ? "bg-[#ede4ff] text-[#6d28d9]"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {currentStep > s.n ? "✓" : s.n}
                  </span>
                  <span className="text-[11px] font-space hidden sm:inline">{s.label}</span>
                </button>
              ))}
            </div>

            {/* Error Message if any */}
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-[#ffdad6] border border-[#ffb4ab] text-[#ba1a1a] text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{errorMessage}</span>
              </div>
            )}

            {/* STEP 1: Personal Information */}
            {currentStep === 1 && (
              <section className="stitch-card p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#d9c8f3]/60">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-space font-bold bg-[#ede4ff] text-[#6d28d9] border border-[#d9c8f3]">
                      STEP 01
                    </span>
                    <h2 className="text-base sm:text-lg font-syne font-bold text-[#281b3c]">
                      Personal Information
                    </h2>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#6d28d9]/10 text-[10px] font-space font-bold text-[#6d28d9]">
                    REQUIRED
                  </span>
                </div>

                {/* Full Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="fullName">
                    Full Name <span className="text-[#6d28d9]">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-[#625875] text-[18px] pointer-events-none">
                      person
                    </span>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      placeholder="e.g. Ada Lovelace"
                      value={formData.fullName}
                      onChange={handleChange}
                      className={`stitch-input with-icon ${errors.fullName ? "stitch-input-error" : ""}`}
                    />
                  </div>
                  {errors.fullName && <p className="text-[11px] text-[#ba1a1a] mt-0.5">{errors.fullName}</p>}
                </div>

                {/* Email Address */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-baseline">
                    <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="email">
                      College Email Address <span className="text-[#6d28d9]">*</span>
                    </label>
                    <span className="text-[10px] text-[#625875]">University email preferred</span>
                  </div>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-[#625875] text-[18px] pointer-events-none">
                      mail
                    </span>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="e.g. ada@soa.ac.in"
                      value={formData.email}
                      onChange={handleChange}
                      className={`stitch-input with-icon ${errors.email ? "stitch-input-error" : ""}`}
                    />
                  </div>
                  {errors.email && <p className="text-[11px] text-[#ba1a1a] mt-0.5">{errors.email}</p>}
                </div>

                {/* Phone Number */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="phone">
                    Phone Number <span className="text-[#6d28d9]">*</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="bg-[#ede4ff] border border-[#d9c8f3] rounded-xl px-3 py-2 text-[#281b3c] text-xs font-space font-bold shrink-0">
                      +91
                    </div>
                    <div className="relative flex-1 flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-[#625875] text-[18px] pointer-events-none">
                        call
                      </span>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="98765 43210"
                        value={formData.phone}
                        onChange={handleChange}
                        className={`stitch-input with-icon ${errors.phone ? "stitch-input-error" : ""}`}
                      />
                    </div>
                  </div>
                  {errors.phone && <p className="text-[11px] text-[#ba1a1a] mt-0.5">{errors.phone}</p>}
                </div>

                {/* College (Host Locked) */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-baseline">
                    <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]">
                      College / Institute
                    </label>
                    <span className="text-[10px] text-[#6d28d9] font-space font-semibold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px]">lock</span>
                      Locked to Host Campus
                    </span>
                  </div>
                  <div className="flex items-center justify-between bg-[#faf0ff] border border-[#d9c8f3] rounded-xl px-3.5 py-2.5 text-xs text-[#281b3c]">
                    <div className="flex items-center gap-2 truncate">
                      <span className="material-symbols-outlined text-[#6d28d9] text-[18px]">school</span>
                      <span className="font-semibold truncate">ITER, Siksha 'O' Anusandhan</span>
                    </div>
                    <span className="material-symbols-outlined text-[#625875] text-[16px]">verified</span>
                  </div>
                </div>

                {/* Registration ID */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="studentId">
                    Student Registration ID <span className="text-[#6d28d9]">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-[#625875] text-[18px] pointer-events-none">
                      badge
                    </span>
                    <input
                      id="studentId"
                      name="studentId"
                      type="text"
                      placeholder="e.g. 2141019284"
                      value={formData.studentId}
                      onChange={handleChange}
                      className={`stitch-input with-icon uppercase ${errors.studentId ? "stitch-input-error" : ""}`}
                    />
                  </div>
                  {errors.studentId && <p className="text-[11px] text-[#ba1a1a] mt-0.5">{errors.studentId}</p>}
                </div>

                {/* Department / Branch */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="branch">
                    Department / Branch <span className="text-[#6d28d9]">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-[#625875] text-[18px] pointer-events-none">
                      account_tree
                    </span>
                    <select
                      id="branch"
                      name="branch"
                      value={formData.branch}
                      onChange={handleChange}
                      className={`stitch-input with-icon appearance-none cursor-pointer ${
                        errors.branch ? "stitch-input-error" : ""
                      }`}
                    >
                      <option value="">Select your academic branch</option>
                      {BRANCH_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                    <span className="material-symbols-outlined absolute right-3 text-[#625875] text-[18px] pointer-events-none">
                      expand_more
                    </span>
                  </div>
                  {errors.branch && <p className="text-[11px] text-[#ba1a1a] mt-0.5">{errors.branch}</p>}
                </div>

                {/* Year of Study */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]">
                    Year of Study <span className="text-[#6d28d9]">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {YEAR_OPTIONS.map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setFormData((p) => ({ ...p, yearOfStudy: yr }))}
                        className={`py-2 px-2 rounded-xl text-xs font-space font-semibold transition-all border ${
                          formData.yearOfStudy === yr
                            ? "bg-[#6d28d9] text-white border-[#6d28d9] shadow-sm"
                            : "bg-[#fcfaff] text-[#281b3c] border-[#d9c8f3] hover:bg-[#ede4ff]"
                        } ${yr.includes("Postgraduate") ? "col-span-2" : ""}`}
                      >
                        {yr}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center justify-between pt-3 border-t border-[#d9c8f3]/60 gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("overview")}
                    className="stitch-btn-secondary w-1/3"
                  >
                    <span>Overview</span>
                  </button>
                  <button
                    type="button"
                    onClick={goToNextStep}
                    className="stitch-btn-primary w-2/3"
                  >
                    <span>Next: Team Formation</span>
                    <span className="material-symbols-outlined text-[17px]">arrow_forward</span>
                  </button>
                </div>
              </section>
            )}

            {/* STEP 2: Team Formation */}
            {currentStep === 2 && (
              <section className="stitch-card p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#d9c8f3]/60">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-space font-bold bg-[#ede4ff] text-[#6d28d9] border border-[#d9c8f3]">
                      STEP 02
                    </span>
                    <h2 className="text-base sm:text-lg font-syne font-bold text-[#281b3c]">
                      Team Formation
                    </h2>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#ede4ff] border border-[#d9c8f3] text-[10px] font-space font-semibold text-[#6d28d9]">
                    1 - 4 MEMBERS
                  </span>
                </div>

                {/* Solo vs Squad Selector Cards */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, participationType: "individual" }))}
                    className={`p-3.5 rounded-xl border text-left transition-all flex flex-col gap-2 ${
                      formData.participationType === "individual"
                        ? "border-2 border-[#6d28d9] bg-[#ede4ff] shadow-sm"
                        : "border-[#d9c8f3] bg-[#fcfaff] hover:bg-[#ede4ff]"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="p-1.5 rounded-lg bg-[#6d28d9] text-white w-fit">
                        <span className="material-symbols-outlined text-[17px]">person</span>
                      </div>
                      {formData.participationType === "individual" && (
                        <span className="material-symbols-outlined text-[#6d28d9] text-[17px]">check_circle</span>
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-syne font-bold text-[#281b3c]">Solo Hacker</div>
                      <div className="text-[10px] text-[#625875]">Compete individually</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, participationType: "team" }))}
                    className={`p-3.5 rounded-xl border text-left transition-all flex flex-col gap-2 ${
                      formData.participationType === "team"
                        ? "border-2 border-[#6d28d9] bg-[#ede4ff] shadow-sm"
                        : "border-[#d9c8f3] bg-[#fcfaff] hover:bg-[#ede4ff]"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="p-1.5 rounded-lg bg-[#6d28d9] text-white w-fit">
                        <span className="material-symbols-outlined text-[17px]">groups</span>
                      </div>
                      {formData.participationType === "team" && (
                        <span className="material-symbols-outlined text-[#6d28d9] text-[17px]">check_circle</span>
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-syne font-bold text-[#6d28d9]">Team / Squad</div>
                      <div className="text-[10px] text-[#625875]">2 to 4 collaborators</div>
                    </div>
                  </button>
                </div>

                {/* Team Form Fields */}
                {formData.participationType === "team" ? (
                  <div className="flex flex-col gap-4 mt-1">
                    {/* Team Name */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between items-baseline">
                        <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="teamName">
                          Team Name <span className="text-[#6d28d9]">*</span>
                        </label>
                        <span className="text-[10px] text-[#625875]">Visible on event roster</span>
                      </div>
                      <div className="relative flex items-center">
                        <span className="material-symbols-outlined absolute left-3 text-[#625875] text-[18px] pointer-events-none">
                          flag
                        </span>
                        <input
                          id="teamName"
                          name="teamName"
                          type="text"
                          placeholder="e.g. CyberFunk Crew"
                          value={formData.teamName}
                          onChange={handleChange}
                          className={`stitch-input with-icon ${errors.teamName ? "stitch-input-error" : ""}`}
                        />
                      </div>
                      {errors.teamName && <p className="text-[11px] text-[#ba1a1a] mt-0.5">{errors.teamName}</p>}
                    </div>

                    {/* Teammates List */}
                    <div className="flex flex-col gap-2.5">
                      <div className="flex justify-between items-center px-0.5">
                        <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]">
                          Teammates ({formData.teammates.length} Added)
                        </label>
                        <span className="text-[10px] text-[#625875]">Max 4 total (You + 3)</span>
                      </div>

                      {formData.teammates.map((mate, idx) => (
                        <div key={idx} className="p-3.5 rounded-xl border border-[#d9c8f3] bg-[#fcfaff] flex flex-col gap-2.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-full bg-[#6d28d9] text-white text-[10px] font-space font-bold flex items-center justify-center">
                                {idx + 1}
                              </span>
                              <span className="text-xs font-syne font-bold text-[#281b3c]">
                                Teammate #{idx + 1}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeTeammate(idx)}
                              className="w-6 h-6 rounded-md bg-white border border-[#d9c8f3] hover:border-[#ba1a1a] text-[#625875] hover:text-[#ba1a1a] flex items-center justify-center transition-all cursor-pointer"
                              title="Remove teammate"
                            >
                              <span className="material-symbols-outlined text-[15px]">close</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              placeholder="Full Name"
                              value={mate.name}
                              onChange={(e) => handleTeammateChange(idx, "name", e.target.value)}
                              className="w-full bg-white border border-[#d9c8f3] rounded-lg px-3 py-2 text-xs text-[#281b3c] outline-none focus:border-[#6d28d9]"
                            />
                            <input
                              type="email"
                              placeholder="Email Address"
                              value={mate.email}
                              onChange={(e) => handleTeammateChange(idx, "email", e.target.value)}
                              className={`w-full bg-white border rounded-lg px-3 py-2 text-xs text-[#281b3c] outline-none focus:border-[#6d28d9] ${
                                errors[`teammate_${idx}_email`] ? "border-[#ba1a1a]" : "border-[#d9c8f3]"
                              }`}
                            />
                          </div>
                          {errors[`teammate_${idx}_email`] && (
                            <p className="text-[10px] text-[#ba1a1a]">{errors[`teammate_${idx}_email`]}</p>
                          )}
                        </div>
                      ))}

                      {formData.teammates.length < 3 && (
                        <button
                          type="button"
                          onClick={addTeammate}
                          className="w-full py-2.5 px-4 rounded-xl bg-white border border-dashed border-[#d9c8f3] hover:border-[#6d28d9] text-[#6d28d9] font-space text-xs font-bold uppercase tracking-wider hover:bg-[#ede4ff] transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">add</span>
                          <span>Add Teammate #{formData.teammates.length + 1} (Optional)</span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-[#d9c8f3] bg-[#fcfaff] text-center flex flex-col items-center gap-2 mt-1">
                    <div className="p-2 rounded-full bg-[#ede4ff] text-[#6d28d9]">
                      <span className="material-symbols-outlined text-[20px]">person</span>
                    </div>
                    <h3 className="text-xs font-syne font-bold text-[#281b3c]">Participating Solo</h3>
                    <p className="text-[11px] text-[#625875] max-w-sm">
                      You will represent your project independently. You can also recruit or connect with other creators during orientation.
                    </p>
                  </div>
                )}

                {/* Step Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-[#d9c8f3]/60 gap-3">
                  <button type="button" onClick={goToPrevStep} className="stitch-btn-secondary w-1/3">
                    <span className="material-symbols-outlined text-[17px]">arrow_back</span>
                    <span>Back</span>
                  </button>
                  <button type="button" onClick={goToNextStep} className="stitch-btn-primary w-2/3">
                    <span>Next: Project &amp; Track</span>
                    <span className="material-symbols-outlined text-[17px]">arrow_forward</span>
                  </button>
                </div>
              </section>
            )}

            {/* STEP 3: Project & Track Details */}
            {currentStep === 3 && (
              <section className="stitch-card p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#d9c8f3]/60">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-space font-bold bg-[#ede4ff] text-[#6d28d9] border border-[#d9c8f3]">
                      STEP 03
                    </span>
                    <h2 className="text-base sm:text-lg font-syne font-bold text-[#281b3c]">
                      Project &amp; Track
                    </h2>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#6d28d9]/10 text-[10px] font-space font-bold text-[#6d28d9]">
                    THE PITCH
                  </span>
                </div>

                {/* Project Title */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-baseline">
                    <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="ideaTitle">
                      Project Title <span className="text-[#6d28d9]">*</span>
                    </label>
                    <span className="text-[10px] text-[#625875]">Max 70 chars</span>
                  </div>
                  <input
                    id="ideaTitle"
                    name="ideaTitle"
                    type="text"
                    maxLength={70}
                    placeholder="e.g. AuraFlow - Decentralized Clean Energy Grid"
                    value={formData.ideaTitle}
                    onChange={handleChange}
                    className={`stitch-input ${errors.ideaTitle ? "stitch-input-error" : ""}`}
                  />
                  {errors.ideaTitle && <p className="text-[11px] text-[#ba1a1a] mt-0.5">{errors.ideaTitle}</p>}
                </div>

                {/* Track Selector */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]">
                      Select Challenge Track <span className="text-[#6d28d9]">*</span>
                    </label>
                    <span className="text-[10px] text-[#625875]">1 Primary Track</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {TRACK_CARDS.map((tr) => (
                      <button
                        key={tr.id}
                        type="button"
                        onClick={() => setFormData((p) => ({ ...p, domain: tr.title }))}
                        className={`track-card-btn ${formData.domain === tr.title ? "selected" : ""}`}
                      >
                        <div
                          className={`p-1.5 rounded-lg shrink-0 ${
                            formData.domain === tr.title ? "bg-[#6d28d9] text-white" : "bg-[#ede4ff] text-[#6d28d9]"
                          }`}
                        >
                          {tr.icon}
                        </div>
                        <div className="min-w-0">
                          <div className={`text-xs font-syne font-bold truncate ${
                            formData.domain === tr.title ? "text-[#6d28d9]" : "text-[#281b3c]"
                          }`}>
                            {tr.title}
                          </div>
                          <div className="text-[10px] text-[#625875] truncate mt-0.5">{tr.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                  {errors.domain && <p className="text-[11px] text-[#ba1a1a] mt-0.5">{errors.domain}</p>}
                </div>

                {/* Problem Statement */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-baseline">
                    <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="problemStatement">
                      Problem Statement <span className="text-[#6d28d9]">*</span>
                    </label>
                    <span className="text-[10px] text-[#625875]">Who is impacted &amp; what fails currently</span>
                  </div>
                  <textarea
                    id="problemStatement"
                    name="problemStatement"
                    rows={3}
                    placeholder="State the core pain point, affected audience, and gaps in present alternatives..."
                    value={formData.problemStatement}
                    onChange={handleChange}
                    className={`stitch-input leading-relaxed ${errors.problemStatement ? "stitch-input-error" : ""}`}
                  />
                  {errors.problemStatement && (
                    <p className="text-[11px] text-[#ba1a1a] mt-0.5">{errors.problemStatement}</p>
                  )}
                </div>

                {/* Proposed Solution */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-baseline">
                    <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="proposedSolution">
                      Proposed Technical Solution <span className="text-[#6d28d9]">*</span>
                    </label>
                    <span className="text-[10px] text-[#625875]">Core mechanism &amp; uniqueness</span>
                  </div>
                  <textarea
                    id="proposedSolution"
                    name="proposedSolution"
                    rows={3}
                    placeholder="Describe how your product/solution works and what sets it apart..."
                    value={formData.proposedSolution}
                    onChange={handleChange}
                    className={`stitch-input leading-relaxed ${errors.proposedSolution ? "stitch-input-error" : ""}`}
                  />
                  {errors.proposedSolution && (
                    <p className="text-[11px] text-[#ba1a1a] mt-0.5">{errors.proposedSolution}</p>
                  )}
                </div>

                {/* Tech Chips */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-baseline">
                    <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]">
                      Technologies Planned
                    </label>
                    <span className="text-[10px] text-[#625875]">Tap to select or type below</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_TECHS.map((tech) => {
                      const selected = (formData.technologies || "").includes(tech);
                      return (
                        <button
                          key={tech}
                          type="button"
                          onClick={() => toggleTechnology(tech)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-space font-semibold transition-all border ${
                            selected
                              ? "bg-[#6d28d9] text-white border-[#6d28d9]"
                              : "bg-[#fcfaff] text-[#281b3c] border-[#d9c8f3] hover:bg-[#ede4ff]"
                          }`}
                        >
                          {tech}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    name="technologies"
                    type="text"
                    placeholder="Or enter custom stack (e.g. PyTorch, Rust, Solidity)"
                    value={formData.technologies}
                    onChange={handleChange}
                    className="stitch-input text-xs mt-1"
                  />
                </div>

                {/* Step Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-[#d9c8f3]/60 gap-3">
                  <button type="button" onClick={goToPrevStep} className="stitch-btn-secondary w-1/3">
                    <span className="material-symbols-outlined text-[17px]">arrow_back</span>
                    <span>Back</span>
                  </button>
                  <button type="button" onClick={goToNextStep} className="stitch-btn-primary w-2/3">
                    <span>Next: Links &amp; Profiles</span>
                    <span className="material-symbols-outlined text-[17px]">arrow_forward</span>
                  </button>
                </div>
              </section>
            )}

            {/* STEP 4: Experience & Profiles */}
            {currentStep === 4 && (
              <section className="stitch-card p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#d9c8f3]/60">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-space font-bold bg-[#ede4ff] text-[#6d28d9] border border-[#d9c8f3]">
                      STEP 04
                    </span>
                    <h2 className="text-base sm:text-lg font-syne font-bold text-[#281b3c]">
                      Experience &amp; Profiles
                    </h2>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#ede4ff] text-[10px] font-space font-bold text-[#6d28d9]">
                    OPTIONAL
                  </span>
                </div>

                <p className="text-xs text-[#625875]">
                  Help mentors and evaluation panels understand your engineering background. First-time builders are enthusiastically supported!
                </p>

                {/* GitHub */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="githubUrl">
                    GitHub / GitLab URL
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-[#625875] text-[18px] pointer-events-none">
                      code
                    </span>
                    <input
                      id="githubUrl"
                      name="githubUrl"
                      type="url"
                      placeholder="https://github.com/username"
                      value={formData.githubUrl}
                      onChange={handleChange}
                      className={`stitch-input with-icon ${errors.githubUrl ? "stitch-input-error" : ""}`}
                    />
                  </div>
                  {errors.githubUrl && <p className="text-[11px] text-[#ba1a1a] mt-0.5">{errors.githubUrl}</p>}
                </div>

                {/* LinkedIn */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="linkedinUrl">
                    LinkedIn Profile
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-[#625875] text-[18px] pointer-events-none">
                      link
                    </span>
                    <input
                      id="linkedinUrl"
                      name="linkedinUrl"
                      type="url"
                      placeholder="https://linkedin.com/in/username"
                      value={formData.linkedinUrl}
                      onChange={handleChange}
                      className={`stitch-input with-icon ${errors.linkedinUrl ? "stitch-input-error" : ""}`}
                    />
                  </div>
                  {errors.linkedinUrl && <p className="text-[11px] text-[#ba1a1a] mt-0.5">{errors.linkedinUrl}</p>}
                </div>

                {/* Past Projects */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="priorExperience">
                    Past Projects &amp; Hackathon Experience
                  </label>
                  <textarea
                    id="priorExperience"
                    name="priorExperience"
                    rows={3}
                    placeholder="Highlight coursework, past builds, or competitions (new hackers welcome)..."
                    value={formData.priorExperience}
                    onChange={handleChange}
                    className="stitch-input leading-relaxed"
                  />
                  <div className="flex items-center gap-1.5 text-[11px] text-[#625875] mt-1">
                    <span className="material-symbols-outlined text-[15px] text-[#6d28d9]">info</span>
                    <span>No prior hackathon experience is mandatory.</span>
                  </div>
                </div>

                {/* Step Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-[#d9c8f3]/60 gap-3">
                  <button type="button" onClick={goToPrevStep} className="stitch-btn-secondary w-1/3">
                    <span className="material-symbols-outlined text-[17px]">arrow_back</span>
                    <span>Back</span>
                  </button>
                  <button type="button" onClick={goToNextStep} className="stitch-btn-primary w-2/3">
                    <span>Next: Review &amp; Submit</span>
                    <span className="material-symbols-outlined text-[17px]">arrow_forward</span>
                  </button>
                </div>
              </section>
            )}

            {/* STEP 5: Final Verification & Pass Preview */}
            {currentStep === 5 && !submissionSuccess && (
              <div className="flex flex-col gap-5">
                <section className="flex flex-col gap-1">
                  <div className="inline-flex items-center gap-1.5 self-start px-2.5 py-0.5 rounded-full bg-[#ede4ff] border border-[#d9c8f3] text-[#6d28d9]">
                    <span className="material-symbols-outlined text-[14px]">check_circle</span>
                    <span className="text-[10px] font-space font-bold tracking-widest uppercase">STEP 05</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-syne font-bold text-[#281b3c]">
                    Final Verification
                  </h2>
                  <p className="text-xs text-[#625875]">
                    Review all submitted credentials and project details before generating your official registration pass.
                  </p>
                </section>

                {/* Official Pass Preview Ticket */}
                <div className="stitch-card overflow-hidden shadow-card">
                  {/* Ticket Header Strip */}
                  <div className="bg-gradient-to-r from-[#ede4ff] via-[#f7f2ff] to-[#ede4ff] px-4 py-3 border-b border-[#d9c8f3] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-white border border-[#d9c8f3] flex items-center justify-center text-[#6d28d9] shadow-sm">
                        <span className="material-symbols-outlined text-[18px]">confirmation_number</span>
                      </div>
                      <div>
                        <span className="block text-[9px] font-space font-bold text-[#6d28d9] uppercase tracking-wider">
                          OFFICIAL PARTICIPANT PASS PREVIEW
                        </span>
                        <span className="text-xs sm:text-sm font-syne font-bold text-[#281b3c]">
                          IDEATHON 2026
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-space font-bold text-[#6d28d9] bg-white px-2 py-0.5 rounded-full border border-[#d9c8f3] shadow-sm">
                      ITER • SOA
                    </span>
                  </div>

                  {/* Ticket Content */}
                  <div className="p-4 flex flex-col gap-3.5">
                    {/* Lead Applicant Box */}
                    <div className="bg-[#faf7ff] border border-[#e5d8f6] rounded-xl p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-space font-bold uppercase tracking-wider text-[#625875] flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px] text-[#6d28d9]">person</span>
                          Lead Applicant
                        </span>
                        <button
                          type="button"
                          onClick={() => setCurrentStep(1)}
                          className="text-[11px] font-space font-bold text-[#6d28d9] hover:underline bg-transparent border-none cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-[#ede4ff] border border-[#d9c8f3] flex items-center justify-center text-[#6d28d9] font-syne font-bold text-xs shrink-0">
                          {formData.fullName ? formData.fullName.substring(0, 2).toUpperCase() : "NA"}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-xs sm:text-sm font-syne font-bold text-[#281b3c] truncate">
                            {formData.fullName || "Participant Name"}
                          </h3>
                          <p className="text-[11px] text-[#625875] truncate mt-0.5">
                            ID: {formData.studentId || "N/A"} • {formData.branch || "Branch"} ({formData.yearOfStudy})
                          </p>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#625875] mt-1.5 pt-1.5 border-t border-[#e5d8f6]">
                            <span className="truncate">{formData.email}</span>
                            <span>{formData.phone}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Team Roster Box */}
                    <div className="bg-[#faf7ff] border border-[#e5d8f6] rounded-xl p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-space font-bold uppercase tracking-wider text-[#625875] flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px] text-[#6d28d9]">groups</span>
                          {formData.participationType === "team" ? "Team / Squad Roster" : "Participation Mode"}
                        </span>
                        <button
                          type="button"
                          onClick={() => setCurrentStep(2)}
                          className="text-[11px] font-space font-bold text-[#6d28d9] hover:underline bg-transparent border-none cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                      <div className="flex items-center justify-between pb-1.5">
                        <span className="text-xs sm:text-sm font-syne font-bold text-[#281b3c]">
                          {formData.participationType === "team" ? formData.teamName || "Squad" : "Solo Hacker"}
                        </span>
                        <span className="text-[10px] font-space font-bold text-[#6d28d9] bg-[#ede4ff] border border-[#d9c8f3] px-2 py-0.5 rounded-full">
                          {formData.participationType === "team" ? `${formData.teammates.length + 1} Hackers` : "Single"}
                        </span>
                      </div>
                      {formData.participationType === "team" && formData.teammates.length > 0 && (
                        <div className="flex flex-col gap-1.5 pt-1">
                          {formData.teammates.filter(t => t.name.trim()).map((t, idx) => (
                            <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-white border border-[#e5d8f6] text-[11px]">
                              <span className="font-semibold text-[#281b3c]">{t.name}</span>
                              <span className="text-[#625875] truncate max-w-[150px]">{t.email}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Pitch Summary Box */}
                    <div className="bg-[#faf7ff] border border-[#e5d8f6] rounded-xl p-3">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-space font-bold uppercase tracking-wider text-[#6d28d9] bg-[#ede4ff] border border-[#d9c8f3] px-2 py-0.5 rounded-full">
                          Track: {formData.domain}
                        </span>
                        <button
                          type="button"
                          onClick={() => setCurrentStep(3)}
                          className="text-[11px] font-space font-bold text-[#6d28d9] hover:underline bg-transparent border-none cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                      <h4 className="text-xs sm:text-sm font-syne font-bold text-[#281b3c] mt-1">
                        {formData.ideaTitle || "Project Title"}
                      </h4>
                      <p className="text-[11px] text-[#625875] mt-1 line-clamp-2 leading-relaxed">
                        {formData.problemStatement || "Problem statement summary"}
                      </p>
                      {formData.technologies && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {formData.technologies.split(",").map((tech, i) => (
                            <span key={i} className="px-2 py-0.5 rounded bg-white border border-[#d9c8f3] text-[10px] font-space font-semibold text-[#281b3c]">
                              {tech.trim()}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Perforated Separator */}
                    <div className="relative py-1 flex items-center justify-center">
                      <div className="w-full border-b border-dashed border-[#d9c8f3]" />
                    </div>

                    {/* Event Dates & Host Milestone */}
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="font-space font-bold uppercase text-[9px] text-[#625875]">Date &amp; Format</span>
                        <div className="font-syne font-bold text-[#281b3c] mt-0.5">03.12.26 • Two parts (5 min)</div>
                      </div>
                      <div className="text-right">
                        <span className="font-space font-bold uppercase text-[9px] text-[#625875]">Venue</span>
                        <div className="font-syne font-bold text-[#6d28d9] mt-0.5">E-113, ITER SOA</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Terms and Consent Checkboxes */}
                <div className="flex flex-col gap-2.5">
                  <label className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#d9c8f3] shadow-sm cursor-pointer select-none">
                    <input
                      type="checkbox"
                      name="agreeTerms"
                      checked={formData.agreeTerms}
                      onChange={handleChange}
                      className="mt-0.5 w-4 h-4 text-[#6d28d9] rounded border-[#d9c8f3] focus:ring-[#6d28d9]"
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-[#281b3c] leading-tight">
                        Confirm team integrity &amp; code originality <span className="text-[#6d28d9]">*</span>
                      </span>
                      <span className="text-[11px] text-[#625875] mt-0.5 leading-snug">
                        I declare all provided affiliations, student identities, and project details are authentic under Ideathon bylaws.
                      </span>
                    </div>
                  </label>
                  {errors.agreeTerms && <p className="text-[11px] text-[#ba1a1a]">{errors.agreeTerms}</p>}

                  <label className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#d9c8f3] shadow-sm cursor-pointer select-none">
                    <input
                      type="checkbox"
                      name="receiveUpdates"
                      checked={formData.receiveUpdates}
                      onChange={handleChange}
                      className="mt-0.5 w-4 h-4 text-[#6d28d9] rounded border-[#d9c8f3] focus:ring-[#6d28d9]"
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-[#281b3c] leading-tight">
                        Receive announcements &amp; mentorship alerts (Optional)
                      </span>
                      <span className="text-[11px] text-[#625875] mt-0.5 leading-snug">
                        Receive sprint briefs, Discord invites, and schedule announcements directly to your inbox.
                      </span>
                    </div>
                  </label>
                </div>

                {/* Submit Action */}
                <div className="flex items-center justify-between pt-2 gap-3">
                  <button type="button" onClick={goToPrevStep} className="stitch-btn-secondary w-1/3">
                    <span className="material-symbols-outlined text-[17px]">arrow_back</span>
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleSubmit}
                    className="stitch-btn-primary w-2/3"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="animate-spin material-symbols-outlined text-[17px]">progress_activity</span>
                        <span>Locking Pass...</span>
                      </>
                    ) : (
                      <>
                        <span>Lock In Registration</span>
                        <span className="material-symbols-outlined text-[17px]">verified</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* CONFIRMED PASS DIALOG (ON SUCCESS) */}
            {submissionSuccess && (
              <div className="stitch-card p-6 flex flex-col items-center text-center shadow-card animate-fadeIn">
                <div className="w-14 h-14 rounded-full bg-[#ede4ff] border border-[#d9c8f3] flex items-center justify-center text-[#6d28d9] mb-3 shadow-md">
                  <span className="material-symbols-outlined text-[30px]">check_circle</span>
                </div>
                <span className="text-[10px] font-space font-bold text-[#6d28d9] uppercase tracking-widest">
                  REGISTRATION CONFIRMED
                </span>
                <h3 className="text-xl font-syne font-bold text-[#281b3c] mt-1">
                  Pass Locked In!
                </h3>
                <p className="text-xs text-[#625875] mt-1.5 max-w-sm">
                  Official credentials issued for{" "}
                  <strong className="text-[#281b3c]">
                    {formData.participationType === "team" ? formData.teamName : formData.fullName}
                  </strong>
                  . A confirmation packet has been logged.
                </p>

                {/* Pass Badge Identifier */}
                <div className="w-full my-4 p-3.5 rounded-2xl bg-[#faf7ff] border border-[#e5d8f6] flex flex-col items-center shadow-inner">
                  <span className="text-[10px] font-space font-bold uppercase tracking-wider text-[#625875]">
                    Applicant Pass ID
                  </span>
                  <span className="text-lg font-space font-extrabold text-[#6d28d9] tracking-wider mt-0.5">
                    {referenceId}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 w-full mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmissionSuccess(false);
                      setActiveTab("overview");
                    }}
                    className="stitch-btn-secondary flex-1"
                  >
                    <span>View Overview</span>
                  </button>
                  <Link to="/" className="stitch-btn-primary flex-1 no-underline">
                    <span>Back to E-Cell Home</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: TRACKS EXPLORER */}
        {activeTab === "tracks" && (
          <div className="flex flex-col gap-4">
            <div className="mb-1">
              <span className="font-space text-[#6d28d9] uppercase tracking-widest font-bold text-[10px]">
                Problem Domains
              </span>
              <h2 className="font-syne text-[22px] text-[#281b3c] font-bold tracking-tight">
                Challenge Tracks
              </h2>
              <p className="text-xs text-[#625875] mt-0.5">
                Pick a track that aligns with your ambition or propose an open interdisciplinary challenge.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {TRACK_CARDS.map((tr) => (
                <div key={tr.id} className="stitch-card p-4 flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#ede4ff] border border-[#d9c8f3] text-[#6d28d9] flex items-center justify-center shrink-0">
                    {tr.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-syne font-bold text-sm text-[#281b3c]">{tr.title}</h3>
                    <p className="text-xs text-[#625875] mt-0.5">{tr.desc}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setFormData((p) => ({ ...p, domain: tr.title }));
                        setActiveTab("registration");
                        setCurrentStep(3);
                      }}
                      className="text-[11px] font-space font-bold text-[#6d28d9] mt-2 inline-flex items-center gap-1 hover:underline bg-transparent border-none cursor-pointer"
                    >
                      <span>Choose this track in registration</span>
                      <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW 4: SCHEDULE / TIMELINE */}
        {activeTab === "schedule" && (
          <div className="flex flex-col gap-4">
            <div className="mb-1">
              <span className="font-space text-[#6d28d9] uppercase tracking-widest font-bold text-[10px]">
                Run of Show • 03.12.26
              </span>
              <h2 className="font-syne text-[22px] text-[#281b3c] font-bold tracking-tight">
                Event Schedule &amp; Format
              </h2>
              <p className="text-xs text-[#625875] mt-0.5">
                Date &amp; Venue: <strong className="text-[#281b3c]">03.12.26 (E-113)</strong> • Two parts, by class timing • <strong className="text-[#281b3c]">5 minutes per team</strong>
              </p>
            </div>

            {/* Format & Rules Summary */}
            <div className="grid grid-cols-2 gap-3">
              <div className="stitch-card p-3.5">
                <span className="font-space text-[10px] font-bold uppercase tracking-wider text-[#625875]">Format</span>
                <div className="font-syne font-bold text-xs text-[#281b3c] mt-0.5">Two parts, by class timing</div>
              </div>
              <div className="stitch-card p-3.5">
                <span className="font-space text-[10px] font-bold uppercase tracking-wider text-[#625875]">Presentation Time</span>
                <div className="font-syne font-bold text-xs text-[#6d28d9] mt-0.5">5 minutes per team</div>
              </div>
            </div>

            <div className="stitch-card p-4 space-y-4">
              {[
                {
                  time: "03.12.26 • Part 1 (Morning)",
                  title: "Morning Session — Venue: E-113",
                  desc: "For students with evening classes (1:50–6:50 PM). Team check-in and 5-minute presentations per team."
                },
                {
                  time: "03.12.26 • Part 2 (Afternoon)",
                  title: "Afternoon Session — Venue: E-113",
                  desc: "For students with morning classes (8:00 AM–1:00 PM). Team check-in and 5-minute presentations per team."
                },
                {
                  time: "End of Part 2",
                  title: "Results Declaration",
                  desc: "Results declared at the end of Part 2 at E-113 following all team evaluations."
                }
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 pb-3 border-b border-[#d9c8f3]/50 last:border-none last:pb-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#6d28d9] mt-1 shrink-0" />
                  <div>
                    <span className="text-[10px] font-space font-bold text-[#6d28d9] uppercase tracking-wider">
                      {item.time}
                    </span>
                    <h4 className="font-syne font-bold text-xs text-[#281b3c] mt-0.5">{item.title}</h4>
                    <p className="text-[11px] text-[#625875] mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-2xl bg-white/85 border border-[#d9c8f3] flex items-start gap-2.5 shadow-sm">
              <span className="material-symbols-outlined text-[18px] text-[#6d28d9] shrink-0 mt-0.5">info</span>
              <p className="text-[11.5px] text-[#625875] leading-relaxed">
                Classes run in two sessions (<strong className="text-[#281b3c]">8:00 AM–1:00 PM</strong> and <strong className="text-[#281b3c]">1:50–6:50 PM</strong>). Attend the part outside your class hours so you don't miss classes.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* STICKY BOTTOM ACTION CTA (When on Overview tab) */}
      {activeTab === "overview" && (
        <div className="fixed bottom-20 left-0 w-full px-4 pb-2 z-40 pointer-events-none">
          <div className="pointer-events-auto max-w-md mx-auto">
            <button
              type="button"
              onClick={startRegistrationFromOverview}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-[#6d28d9] text-white font-space text-[14px] font-bold tracking-wide uppercase shadow-[0_10px_25px_rgba(109,40,217,0.3)] hover:opacity-95 active:scale-95 transition-all text-center border-none cursor-pointer"
            >
              <span>START REGISTRATION</span>
              <span className="material-symbols-outlined text-[19px]">arrow_forward</span>
            </button>
          </div>
        </div>
      )}

      {/* FIXED 4-TAB BOTTOM NAVIGATION */}
      <nav className="stitch-bottom-nav">
        <div className="stitch-bottom-nav-inner">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 px-3 rounded-xl transition-colors border-none bg-transparent cursor-pointer ${
              activeTab === "overview"
                ? "text-[#6d28d9] bg-[#ede4ff] font-bold"
                : "text-[#625875] hover:text-[#6d28d9]"
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">explore</span>
            <span className="font-space text-[10.5px]">Overview</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("registration")}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 px-3 rounded-xl transition-colors border-none bg-transparent cursor-pointer ${
              activeTab === "registration"
                ? "text-[#6d28d9] bg-[#ede4ff] font-bold"
                : "text-[#625875] hover:text-[#6d28d9]"
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">how_to_reg</span>
            <span className="font-space text-[10.5px]">Register</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("tracks")}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 px-3 rounded-xl transition-colors border-none bg-transparent cursor-pointer ${
              activeTab === "tracks"
                ? "text-[#6d28d9] bg-[#ede4ff] font-bold"
                : "text-[#625875] hover:text-[#6d28d9]"
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">military_tech</span>
            <span className="font-space text-[10.5px]">Tracks</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("schedule")}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 px-3 rounded-xl transition-colors border-none bg-transparent cursor-pointer ${
              activeTab === "schedule"
                ? "text-[#6d28d9] bg-[#ede4ff] font-bold"
                : "text-[#625875] hover:text-[#6d28d9]"
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">calendar_month</span>
            <span className="font-space text-[10.5px]">Schedule</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
