import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, LayoutGroup, animate, motion, useInView, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock,
  Code2,
  Compass,
  Cpu,
  Flag,
  GitBranch,
  Globe,
  GraduationCap,
  HeartPulse,
  Home,
  IdCard,
  Info,
  Layers,
  Leaf,
  Lightbulb,
  Link2,
  Loader2,
  Lock,
  Mail,
  Megaphone,
  Phone,
  Plus,
  Rocket,
  ShieldCheck,
  Sparkles,
  Ticket,
  Timer,
  Trophy,
  User,
  Users,
  Wallet,
  X
} from "lucide-react";
import { executeWithFailover } from "../../lib/pocketbase";
import "./IdeathonRegistration.css";

const COLLECTION_NAME = process.env.REACT_APP_IDEATHON_COLLECTION || "ideathon_registrations";
const DRAFT_STORAGE_KEY = "ecell_ideathon_draft_v1";
const PENDING_SYNC_STORAGE_KEY = "ecell_ideathon_pending_sync_v1";
const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];
const ECELL_GLOW_COLORS = [
  "#6d28d9",
  "#8b5cf6",
  "#d9c8f3",
  "#8b5cf6",
  "#6d28d9",
  "#d9c8f3",
  "#8b5cf6",
  "#6d28d9",
  "#d9c8f3",
  "#8b5cf6"
];

const cn = (...classes) => classes.filter(Boolean).join(" ");

/**
 * Hand-ported from Vengeance UI GlowBorderCard (MIT) and adapted to E-Cell's purple palette.
 */
const GlowBorderCard = React.forwardRef(
  (
    {
      children,
      className = "",
      contentClassName = "",
      animationDuration = 4,
      gradientColors = ECELL_GLOW_COLORS,
      paused = false,
      style,
      ...props
    },
    ref
  ) => {
    const colorVars = {};
    for (let i = 0; i < 10; i += 1) {
      colorVars[`--glow-color-${i + 1}`] = gradientColors[i % gradientColors.length];
    }

    return (
      <div
        ref={ref}
        className={cn("vng-glow-card", className)}
        style={{
          "--glow-animation-duration": `${animationDuration}s`,
          ...colorVars,
          ...style
        }}
        {...props}
      >
        <div
          aria-hidden="true"
          className={cn("vng-glow-layer glow-conic", paused ? "[animation-play-state:paused]" : "")}
        />
        <div className={cn("vng-glow-inner", contentClassName)}>
          {children}
        </div>
      </div>
    );
  }
);
GlowBorderCard.displayName = "GlowBorderCard";

/**
 * Hand-ported from Vengeance UI AnimatedButton (MIT); shine runs once per hover/focus (no idle loop).
 */
const AnimatedButton = ({
  children,
  className = "",
  type = "button",
  disabled = false,
  onMouseEnter,
  onFocus,
  ...rest
}) => {
  const reducedMotion = useReducedMotion();
  const [shineRun, setShineRun] = useState(0);

  const triggerShine = () => {
    if (!disabled && !reducedMotion) {
      setShineRun((count) => count + 1);
    }
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={reducedMotion || disabled ? undefined : { scale: 1.01 }}
      whileTap={reducedMotion || disabled ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
      onMouseEnter={(e) => {
        triggerShine();
        if (onMouseEnter) onMouseEnter(e);
      }}
      onFocus={(e) => {
        triggerShine();
        if (onFocus) onFocus(e);
      }}
      className={cn("vng-animated-btn", className)}
      {...rest}
    >
      <span className="relative z-10 inline-flex items-center justify-center gap-2 w-full">
        {children}
      </span>

      {shineRun > 0 && !reducedMotion && !disabled && (
        <motion.span
          key={`sweep-${shineRun}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            background:
              "linear-gradient(-75deg, transparent 28%, rgba(237, 228, 255, 0.25) 50%, transparent 72%)",
            backgroundSize: "200% 100%"
          }}
          initial={{ backgroundPosition: "120% 0", opacity: 0.9 }}
          animate={{ backgroundPosition: "-80% 0", opacity: 0 }}
          transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
        />
      )}
    </motion.button>
  );
};

/**
 * Hand-ported from Vengeance UI StaggerText (MIT); capped <= 250ms and plays once on initial load.
 */
const StaggerText = ({
  children,
  animate = true,
  delay = 0,
  textClassName = "",
  onComplete
}) => {
  const reducedMotion = useReducedMotion();
  const text = typeof children === "string" ? children : String(children || "");
  const words = text.split(" ");
  const shouldAnimate = animate && !reducedMotion;

  if (!shouldAnimate) {
    return (
      <span className="inline-block">
        {words.map((word, idx) => (
          <span key={idx} className={cn("inline-block", textClassName)}>
            {word}
            {idx < words.length - 1 ? "\u00A0" : ""}
          </span>
        ))}
      </span>
    );
  }

  const containerVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.04,
        delayChildren: delay
      }
    }
  };

  const itemVariants = {
    hidden: { y: "105%", opacity: 0 },
    show: {
      y: "0%",
      opacity: 1,
      transition: { duration: 0.2, ease: EASE_OUT_EXPO }
    }
  };

  return (
    <motion.span
      variants={containerVariants}
      initial="hidden"
      animate="show"
      onAnimationComplete={() => {
        if (onComplete) onComplete();
      }}
      style={{ display: "inline-block" }}
    >
      {words.map((word, i) => (
        <span
          key={i}
          className="inline-block overflow-hidden relative"
          style={{ verticalAlign: "top" }}
        >
          <motion.span
            variants={itemVariants}
            className={cn("inline-block will-change-transform", textClassName)}
          >
            {word}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
};

/**
 * Hand-ported from Vengeance UI StatsCounter (MIT); counts up once (<= 800ms) on scroll-in.
 */
const StatsCounter = ({
  value,
  duration = 0.75,
  hasPlayed = false,
  className = "",
  onComplete
}) => {
  const ref = useRef(null);
  const reducedMotion = useReducedMotion();
  const isInView = useInView(ref, { once: true, margin: "-40px" });
  const completedRef = useRef(Boolean(reducedMotion || hasPlayed));
  const [displayValue, setDisplayValue] = useState(
    reducedMotion || hasPlayed ? value : 0
  );

  useEffect(() => {
    if (reducedMotion || hasPlayed || completedRef.current) {
      completedRef.current = true;
      setDisplayValue(value);
      return undefined;
    }

    if (!isInView) return undefined;

    const controls = animate(0, value, {
      duration: Math.min(duration, 0.8),
      ease: EASE_OUT_EXPO,
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
      onComplete: () => {
        completedRef.current = true;
        setDisplayValue(value);
        if (onComplete) onComplete();
      }
    });

    return () => controls.stop();
  }, [isInView, value, duration, reducedMotion, hasPlayed, onComplete]);

  return (
    <span ref={ref} className={cn("tabular-nums inline-block min-w-[2ch]", className)}>
      {displayValue}
    </span>
  );
};

/**
 * Hand-ported from Vengeance UI GlassDock (MIT) with floating pill glass styling,
 * animated layoutId pill, spring tap + ripple, desktop hover elevation, and stationary page sync.
 */
const GlassDock = React.memo(({ items, activeId, onSelect }) => {
  const reducedMotion = useReducedMotion();
  const [hoveredId, setHoveredId] = useState(null);
  const [canHover, setCanHover] = useState(false);
  const [ripples, setRipples] = useState([]);
  const rippleCounterRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(Boolean(mq.matches));
    update();
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    }
    return undefined;
  }, []);

  const spawnRipple = (itemId, clientX, clientY, targetEl) => {
    if (reducedMotion || !targetEl) return;
    const rect = targetEl.getBoundingClientRect();
    const x = clientX ? clientX - rect.left : rect.width / 2;
    const y = clientY ? clientY - rect.top : rect.height / 2;
    rippleCounterRef.current += 1;
    const id = rippleCounterRef.current;
    setRipples((prev) => [...prev.slice(-4), { id, itemId, x, y }]);
  };

  const triggerHaptic = () => {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(10);
      } catch (err) {
        // Ignore unsupported vibration environments
      }
    }
  };

  return (
    <div className="stitch-bottom-dock-wrap">
      <nav
        className="stitch-bottom-nav glass-dock glass-border"
        aria-label="Ideathon Navigation"
      >
        <LayoutGroup id="ideathon-glass-dock">
          <div
            className="stitch-bottom-nav-inner"
            onMouseLeave={() => setHoveredId(null)}
          >
            {items.map((item, idx) => {
              const Icon = item.icon;
              const isActive = activeId === item.id;
              const isHovered = canHover && hoveredId === item.id;
              const itemRipples = ripples.filter((r) => r.itemId === item.id);

              return (
                <React.Fragment key={item.id}>
                  {idx > 0 && <span className="glass-dock-divider" aria-hidden="true" />}
                  <motion.button
                    type="button"
                    onPointerDown={(e) => {
                      spawnRipple(item.id, e.clientX, e.clientY, e.currentTarget);
                    }}
                    onClick={(e) => {
                      if (e.detail === 0) {
                        spawnRipple(item.id, 0, 0, e.currentTarget);
                      }
                      triggerHaptic();
                      onSelect(item.id);
                    }}
                    onMouseEnter={() => {
                      if (canHover) setHoveredId(item.id);
                    }}
                    onFocus={() => {
                      if (canHover) setHoveredId(item.id);
                    }}
                    onBlur={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                    whileHover={
                      canHover && !reducedMotion
                        ? {
                            y: -3,
                            transition: { duration: 0.2, ease: EASE_OUT_EXPO }
                          }
                        : undefined
                    }
                    whileTap={
                      reducedMotion
                        ? undefined
                        : {
                            scale: 0.88,
                            transition: {
                              type: "spring",
                              duration: 0.22,
                              bounce: 0.35
                            }
                          }
                    }
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: "spring", duration: 0.22, bounce: 0.25 }
                    }
                    aria-label={item.title}
                    aria-current={isActive ? "page" : undefined}
                    className={cn("glass-dock-item", isActive ? "is-active" : "")}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="ideathon-dock-active-pill"
                        aria-hidden="true"
                        className="glass-dock-pill"
                        transition={
                          reducedMotion
                            ? { duration: 0 }
                            : { type: "spring", duration: 0.4, bounce: 0.18 }
                        }
                      />
                    )}

                    {itemRipples.map((rp) => (
                      <motion.span
                        key={rp.id}
                        aria-hidden="true"
                        className="glass-dock-ripple"
                        style={{ left: rp.x, top: rp.y }}
                        initial={{ scale: 0, opacity: 0.42 }}
                        animate={{ scale: 2.8, opacity: 0 }}
                        transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                        onAnimationComplete={() => {
                          setRipples((prev) => prev.filter((itemR) => itemR.id !== rp.id));
                        }}
                      />
                    ))}

                    <motion.span
                      className="relative z-[2] inline-flex items-center justify-center"
                      initial={false}
                      animate={
                        reducedMotion
                          ? undefined
                          : { scale: isHovered ? 1.06 : 1 }
                      }
                      transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                    >
                      <motion.span
                        className="inline-flex items-center justify-center"
                        initial={false}
                        animate={
                          reducedMotion
                            ? undefined
                            : isActive
                              ? { scale: [1, 1.12, 1] }
                              : { scale: 1 }
                        }
                        transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                      >
                        <Icon className="w-[20px] h-[20px]" strokeWidth={isActive ? 2 : 1.75} />
                      </motion.span>
                    </motion.span>

                    <span className="relative z-[2] font-space text-[11px] sm:text-xs leading-tight tracking-tight">
                      {item.title}
                    </span>

                    {isActive && (
                      <span className="glass-dock-bar-wrap" aria-hidden="true">
                        <motion.span
                          layoutId="ideathon-dock-active-bar"
                          className="glass-dock-bar"
                          transition={
                            reducedMotion
                              ? { duration: 0 }
                              : { type: "spring", duration: 0.4, bounce: 0.18 }
                          }
                        />
                      </span>
                    )}
                  </motion.button>
                </React.Fragment>
              );
            })}
          </div>
        </LayoutGroup>
      </nav>
    </div>
  );
});
GlassDock.displayName = "GlassDock";

const DOCK_TABS = [
  { id: "overview", title: "Overview", icon: Compass },
  { id: "registration", title: "Register", icon: ClipboardList },
  { id: "tracks", title: "Tracks", icon: Award },
  { id: "schedule", title: "Schedule", icon: CalendarDays }
];

const EVENT_STATS = [
  { label: "Hours Sprint", value: 36 },
  { label: "Tracks", value: 6 },
  { label: "Steps to Register", value: 5 },
  { label: "Max Team Size", value: 4 }
];

const syncRegistrationPayload = async (submissionPayload) => {
  try {
    await executeWithFailover((client, { signal }) =>
      client.collection(COLLECTION_NAME).create(submissionPayload, {
        requestKey: submissionPayload.referenceId,
        signal
      })
    );
    return { synced: true, target: COLLECTION_NAME };
  } catch (pbErr) {
    console.warn("PocketBase primary collection create failed across pool, trying fallback:", pbErr);
    const fallbackData = {
      name: submissionPayload.fullName,
      email: submissionPayload.email,
      phone: submissionPayload.phone,
      college: submissionPayload.college,
      branch: submissionPayload.branch,
      team: submissionPayload.domain || "Ideathon",
      comments: `[Ideathon Ref: ${submissionPayload.referenceId}] Team: ${submissionPayload.teamName || "Solo"}, Title: ${submissionPayload.ideaTitle}`
    };
    await executeWithFailover((client, { signal }) =>
      client.collection("registrations").create(fallbackData, {
        requestKey: `${submissionPayload.referenceId}_fallback`,
        signal
      })
    );
    return { synced: true, target: "registrations" };
  }
};

const queuePendingSync = (submissionPayload) => {
  try {
    const raw = localStorage.getItem(PENDING_SYNC_STORAGE_KEY);
    const existing = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(existing) ? existing : [];
    if (!list.some((item) => item && item.referenceId === submissionPayload.referenceId)) {
      list.push(submissionPayload);
      localStorage.setItem(PENDING_SYNC_STORAGE_KEY, JSON.stringify(list));
    }
  } catch (err) {
    // Ignore storage quota errors
  }
};

const flushPendingSyncQueue = async () => {
  try {
    const raw = localStorage.getItem(PENDING_SYNC_STORAGE_KEY);
    if (!raw) return;
    const list = JSON.parse(raw);
    if (!Array.isArray(list) || list.length === 0) return;

    const remaining = [];
    for (const payload of list) {
      try {
        await syncRegistrationPayload(payload);
      } catch (err) {
        remaining.push(payload);
      }
    }

    if (remaining.length > 0) {
      localStorage.setItem(PENDING_SYNC_STORAGE_KEY, JSON.stringify(remaining));
    } else {
      localStorage.removeItem(PENDING_SYNC_STORAGE_KEY);
    }
  } catch (err) {
    // Ignore parse/storage errors
  }
};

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

const STEP_META = [
  { n: 1, shortLabel: "Profile", fullLabel: "Personal Information" },
  { n: 2, shortLabel: "Team", fullLabel: "Team Formation" },
  { n: 3, shortLabel: "Idea", fullLabel: "Project & Track" },
  { n: 4, shortLabel: "Links", fullLabel: "Experience & Profiles" },
  { n: 5, shortLabel: "Review", fullLabel: "Final Verification" }
];

const TRACK_CARDS = [
  {
    id: "ai-ml",
    title: "AI & Machine Learning",
    desc: "Models, Vision & Autonomous Agents",
    icon: <Cpu className="w-5 h-5" strokeWidth={1.75} />
  },
  {
    id: "fintech-web3",
    title: "FinTech & Web3",
    desc: "Payments, DeFi & Decentralized Systems",
    icon: <Wallet className="w-5 h-5" strokeWidth={1.75} />
  },
  {
    id: "healthcare",
    title: "Digital Healthcare",
    desc: "Smart Diagnostics & Clinical Care",
    icon: <HeartPulse className="w-5 h-5" strokeWidth={1.75} />
  },
  {
    id: "edtech",
    title: "Education Tech",
    desc: "Personalized Learning & Systems",
    icon: <BookOpen className="w-5 h-5" strokeWidth={1.75} />
  },
  {
    id: "sustainability",
    title: "Climate & Eco",
    desc: "Clean Tech & Renewable Grid Systems",
    icon: <Leaf className="w-5 h-5" strokeWidth={1.75} />
  },
  {
    id: "open-innovation",
    title: "Open Innovation",
    desc: "Cross-Disciplinary & High Social Impact",
    icon: <Globe className="w-5 h-5" strokeWidth={1.75} />
  }
];

const SUGGESTED_TECHS = [
  "Python", "React", "Node.js", "Solidity", "PyTorch", "Flutter", "FastAPI", "Docker", "TailwindCSS", "Next.js"
];

const INITIAL_FORM_DATA = {
  // Step 1: Personal
  fullName: "",
  email: "",
  phone: "",
  college: "ITER, Siksha 'O' Anusandhan",
  studentId: "",
  branch: "",
  yearOfStudy: "",

  // Step 2: Team
  participationType: "",
  teamName: "",
  teammates: [],

  // Step 3: Idea
  ideaTitle: "",
  problemStatement: "",
  proposedSolution: "",
  domain: "",
  technologies: "",

  // Step 4: Experience
  githubUrl: "",
  linkedinUrl: "",
  priorExperience: "",

  // Step 5: Confirm
  agreeTerms: false,
  receiveUpdates: false
};

const INITIAL_VALIDATED_STEPS = {
  1: false,
  2: false,
  3: false,
  4: false,
  5: false
};

const getStepErrors = (step, data) => {
  const errs = {};

  if (step === 1) {
    if (!data.fullName.trim()) errs.fullName = "Full name is required.";
    if (!data.email.trim()) {
      errs.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    if (!data.phone.trim()) {
      errs.phone = "Phone number is required.";
    } else if (!/^[0-9+\s-]{10,14}$/.test(data.phone.trim())) {
      errs.phone = "Please enter a valid 10-digit phone number.";
    }
    if (!data.college.trim()) errs.college = "College/university name is required.";
    if (!data.studentId.trim()) errs.studentId = "Registration / Student ID is required.";
    if (!data.branch) errs.branch = "Please select your department/branch.";
    if (!data.yearOfStudy) errs.yearOfStudy = "Please select your year of study.";
  }

  if (step === 2) {
    if (!data.participationType) {
      errs.participationType = "Please choose Solo Hacker or Team / Squad.";
    } else if (data.participationType === "team") {
      if (!data.teamName.trim()) errs.teamName = "Team name is required for squad participation.";
      data.teammates.forEach((tm, idx) => {
        if (tm.name.trim() && !tm.email.trim()) {
          errs[`teammate_${idx}_email`] = `Teammate #${idx + 1} email is required.`;
        } else if (tm.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tm.email.trim())) {
          errs[`teammate_${idx}_email`] = `Teammate #${idx + 1} email is invalid.`;
        }
      });
    }
  }

  if (step === 3) {
    if (!data.ideaTitle.trim()) errs.ideaTitle = "Project title is required.";
    if (!data.domain) errs.domain = "Please select a hackathon track.";
    if (!data.problemStatement.trim()) {
      errs.problemStatement = "Please summarize the core problem statement.";
    } else if (data.problemStatement.trim().length < 15) {
      errs.problemStatement = "Problem statement should be at least 15 characters.";
    }
    if (!data.proposedSolution.trim()) {
      errs.proposedSolution = "Please describe your proposed solution.";
    } else if (data.proposedSolution.trim().length < 15) {
      errs.proposedSolution = "Proposed solution should be at least 15 characters.";
    }
  }

  if (step === 4) {
    if (data.githubUrl.trim() && !/^https?:\/\//i.test(data.githubUrl.trim())) {
      errs.githubUrl = "Please include http:// or https:// in the GitHub link.";
    }
    if (data.linkedinUrl.trim() && !/^https?:\/\//i.test(data.linkedinUrl.trim())) {
      errs.linkedinUrl = "Please include http:// or https:// in the LinkedIn link.";
    }
  }

  if (step === 5) {
    if (!data.agreeTerms) {
      errs.agreeTerms = "You must confirm that your team submission is authentic and original.";
    }
  }

  return errs;
};

const getFieldOrderForStep = (step, data) => {
  if (step === 1) return ["fullName", "email", "phone", "studentId", "branch", "yearOfStudy"];
  if (step === 2) {
    const teammateKeys = data.teammates.map((_, idx) => `teammate_${idx}_email`);
    return ["participationType", "teamName", ...teammateKeys];
  }
  if (step === 3) return ["ideaTitle", "domain", "problemStatement", "proposedSolution"];
  if (step === 4) return ["githubUrl", "linkedinUrl"];
  if (step === 5) return ["agreeTerms"];
  return [];
};

const getErrorTargetId = (errorKey) => {
  if (errorKey === "yearOfStudy") return "yearOfStudy-group";
  if (errorKey === "participationType") return "participationType-group";
  if (errorKey === "domain") return "domain-group";
  return errorKey;
};

const hasDraftContent = (data) => {
  return Boolean(
    data.fullName ||
    data.email ||
    data.phone ||
    data.studentId ||
    data.branch ||
    data.yearOfStudy ||
    data.participationType ||
    data.teamName ||
    data.teammates.length > 0 ||
    data.ideaTitle ||
    data.problemStatement ||
    data.proposedSolution ||
    data.domain ||
    data.technologies ||
    data.githubUrl ||
    data.linkedinUrl ||
    data.priorExperience ||
    data.agreeTerms ||
    data.receiveUpdates
  );
};

const getInitials = (fullName) => {
  const words = (fullName || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "NA";
  if (words.length === 1) return words[0].substring(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
};

const loadDraftFromStorage = () => {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.formData) return null;
    return {
      formData: {
        ...INITIAL_FORM_DATA,
        ...parsed.formData,
        teammates: Array.isArray(parsed.formData.teammates) ? parsed.formData.teammates : []
      },
      validatedSteps: {
        ...INITIAL_VALIDATED_STEPS,
        ...(parsed.validatedSteps || {})
      },
      currentStep: typeof parsed.currentStep === "number" && parsed.currentStep >= 1 && parsed.currentStep <= 5
        ? parsed.currentStep
        : 1
    };
  } catch (err) {
    return null;
  }
};

export default function IdeathonRegistration() {
  const savedDraft = React.useMemo(() => loadDraftFromStorage(), []);
  const reducedMotion = useReducedMotion();

  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "registration" | "tracks" | "schedule"
  const [currentStep, setCurrentStep] = useState(savedDraft ? savedDraft.currentStep : 1);
  const [stepDirection, setStepDirection] = useState("forward");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [referenceId, setReferenceId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [bannerLoaded, setBannerLoaded] = useState(false);
  const [revealEpoch, setRevealEpoch] = useState(0);
  const bannerImgRef = useRef(null);
  const mainRef = useRef(null);
  const heroPlayedRef = useRef(false);
  const statsPlayedRef = useRef(false);

  const [formData, setFormData] = useState(savedDraft ? savedDraft.formData : INITIAL_FORM_DATA);
  const [validatedSteps, setValidatedSteps] = useState(
    savedDraft ? savedDraft.validatedSteps : INITIAL_VALIDATED_STEPS
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const originalTitle = document.title;
    document.title = "IDEATHON 2026 | Innovation & Entrepreneurship Cell";
    return () => {
      document.title = originalTitle;
    };
  }, []);

  // Retry any offline/spike-queued submissions when connectivity returns
  useEffect(() => {
    flushPendingSyncQueue();
    const handleOnline = () => {
      flushPendingSyncQueue();
    };
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, []);

  // Scroll to top when stepping within registration or showing confirmation;
  // tab-switch scroll runs in AnimatePresence onExitComplete so the exiting view fades smoothly first.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [currentStep, submissionSuccess]);

  useEffect(() => {
    if (
      activeTab === "overview" &&
      bannerImgRef.current &&
      bannerImgRef.current.complete &&
      bannerImgRef.current.naturalWidth > 0
    ) {
      setBannerLoaded(true);
    }
  }, [activeTab]);

  // Autosave draft to localStorage on every change
  useEffect(() => {
    try {
      if (submissionSuccess) return;
      if (hasDraftContent(formData)) {
        localStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify({ formData, validatedSteps, currentStep })
        );
      } else {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      }
    } catch (err) {
      // Ignore storage quota errors
    }
  }, [formData, validatedSteps, currentStep, submissionSuccess]);

  // Scroll reveal observer for cards with 60ms stagger (synced with AnimatePresence tab mounts)
  useEffect(() => {
    const observeReveals = () => {
      const elements = Array.from(document.querySelectorAll(".ideathon-stitch-root [data-reveal]"));
      if (elements.length === 0) return null;

      if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
        elements.forEach((el) => el.classList.add("is-visible"));
        return null;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
      );

      elements.forEach((el) => {
        if (!el.classList.contains("is-visible")) {
          observer.observe(el);
        }
      });

      return observer;
    };

    let io = observeReveals();
    let mo = null;
    if (mainRef.current && typeof MutationObserver !== "undefined") {
      mo = new MutationObserver(() => {
        if (io) io.disconnect();
        io = observeReveals();
      });
      mo.observe(mainRef.current, { childList: true });
    }

    return () => {
      if (io) io.disconnect();
      if (mo) mo.disconnect();
    };
  }, [activeTab, currentStep, revealEpoch]);

  const isStepComplete = (step) => {
    return Boolean(validatedSteps[step]) && Object.keys(getStepErrors(step, formData)).length === 0;
  };

  const focusFieldByKey = (errorKey) => {
    const targetId = getErrorTargetId(errorKey);
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus({ preventScroll: true });
    }
  };

  const clearError = (key) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
    clearError(name);
  };

  const handleTeammateChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.teammates];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, teammates: updated };
    });
    clearError(`teammate_${index}_email`);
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
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => {
        if (k.startsWith("teammate_")) delete next[k];
      });
      return next;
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
    const errs = getStepErrors(step, formData);
    setErrors(errs);

    if (Object.keys(errs).length > 0) {
      setValidatedSteps((prev) => ({ ...prev, [step]: false }));
      const order = getFieldOrderForStep(step, formData);
      const firstErrorKey = order.find((key) => errs[key]) || Object.keys(errs)[0];
      if (firstErrorKey) {
        requestAnimationFrame(() => focusFieldByKey(firstErrorKey));
      }
      return false;
    }

    setValidatedSteps((prev) => ({ ...prev, [step]: true }));
    return true;
  };

  const goToStep = (targetStep) => {
    if (targetStep === currentStep) return;
    setStepDirection(targetStep > currentStep ? "forward" : "backward");
    setErrors({});
    setCurrentStep(targetStep);
  };

  const goToNextStep = () => {
    if (validateStep(currentStep)) {
      const nextStep = Math.min(currentStep + 1, 5);
      setStepDirection("forward");
      setErrors({});
      setCurrentStep(nextStep);
    }
  };

  const goToPrevStep = () => {
    const prevStep = Math.max(currentStep - 1, 1);
    setStepDirection("backward");
    setErrors({});
    setCurrentStep(prevStep);
  };

  const switchTab = useCallback((tab) => {
    setActiveTab((prev) => {
      if (prev === "overview" && tab !== "overview") {
        heroPlayedRef.current = true;
      }
      return tab;
    });
    setErrors({});
  }, []);

  const handleChooseTrackFromTab = (trackTitle) => {
    heroPlayedRef.current = true;
    setFormData((prev) => ({ ...prev, domain: trackTitle }));
    setErrors({});
    const step1Ready = isStepComplete(1);
    const step2Ready = isStepComplete(2);
    const targetStep = step1Ready ? (step2Ready ? 3 : 2) : 1;
    setStepDirection("forward");
    setCurrentStep(targetStep);
    setActiveTab("registration");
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
      teammates: formData.participationType === "team" ? JSON.stringify(formData.teammates.filter((t) => t.name.trim())) : "[]",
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
        await syncRegistrationPayload(submissionPayload);
      } catch (syncErr) {
        console.warn("All PocketBase endpoints failed; queued submission for background sync:", syncErr);
        queuePendingSync(submissionPayload);
      }

      // Local storage backup
      const localBackups = JSON.parse(localStorage.getItem("ecell_ideathon_registrations") || "[]");
      localBackups.push(submissionPayload);
      localStorage.setItem("ecell_ideathon_registrations", JSON.stringify(localBackups));

      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch (storageErr) {
        // Ignore
      }

      setReferenceId(generatedRef);
      setSubmissionSuccess(true);
    } catch (err) {
      console.error("Submission failed:", err);
      setErrorMessage("Something went wrong while submitting. Please try again or reach out to the E-Cell team.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const startRegistrationFromOverview = useCallback(() => {
    switchTab("registration");
  }, [switchTab]);

  const canJumpToStep = (targetStep) => {
    if (targetStep === currentStep) return false;
    if (targetStep < currentStep) return true;
    for (let s = 1; s < targetStep; s += 1) {
      if (!isStepComplete(s)) return false;
    }
    return true;
  };

  const activeErrorEntries = Object.entries(errors);
  const currentStepMeta = STEP_META[currentStep - 1] || STEP_META[0];
  const namedTeammates = formData.teammates.filter((t) => t.name.trim());
  const teamMemberCount = 1 + (formData.participationType === "team" ? namedTeammates.length : 0);
  const selectedTechTokens = formData.technologies
    ? formData.technologies.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const tabTransitionProps = {
    initial: reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 },
    animate: {
      opacity: 1,
      y: 0,
      transition: reducedMotion ? { duration: 0 } : { duration: 0.21, ease: EASE_OUT_EXPO }
    },
    exit: {
      opacity: 0,
      transition: reducedMotion ? { duration: 0 } : { duration: 0.11, ease: "easeOut" }
    }
  };

  return (
    <div className="ideathon-stitch-root">
      {/* Ambient Floating Bokeh and Mesh Background */}
      <div className="ambient-decorations" aria-hidden="true">
        <div className="ambient-blob ambient-blob-1 absolute -top-32 -left-28 w-96 h-96 rounded-full bg-gradient-to-tr from-[#6d28d9]/15 via-[#8b5cf6]/20 to-transparent anim-glow" />
        <div
          className="ambient-blob ambient-blob-2 absolute top-[35%] -right-28 w-[400px] h-[400px] rounded-full bg-gradient-to-bl from-[#8b5cf6]/15 via-[#d9c8f3]/35 to-transparent anim-glow"
          style={{ animationDelay: "-3s" }}
        />
        <div
          className="ambient-blob ambient-blob-3 absolute top-[70%] -left-20 w-80 h-80 rounded-full bg-gradient-to-br from-[#6d28d9]/10 via-[#d9c8f3]/25 to-transparent anim-glow"
          style={{ animationDelay: "-5s" }}
        />

        {/* Soft 3D-like Lavender Bokeh Spheres */}
        <div className="bokeh-sphere-1 anim-float-1" />
        <div className="bokeh-sphere-2 anim-float-2" />
        <div className="bokeh-sphere-3 anim-float-3" />

        {/* Micro Sparkles */}
        <div className="absolute top-44 left-8 text-[#6d28d9]/40 anim-twinkle">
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
        <div className="stitch-container stitch-header-inner">
          <Link to="/" className="flex items-center gap-3 no-underline min-w-0 min-h-[44px]">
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
              <span className="text-xs text-[#625875] font-medium tracking-tight leading-tight break-words">
                Innovation &amp; Entrepreneurship Cell
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-[#ede4ff] border border-[#d9c8f3] text-xs font-space font-semibold text-[#6d28d9]">
              ITER • SOA
            </span>
            <Link
              to="/"
              className="w-11 h-11 rounded-full bg-[#6d28d9] text-white flex items-center justify-center shadow-sm hover:opacity-90 transition-opacity"
              title="Return to Home"
              aria-label="Return to Home"
            >
              <Home className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main ref={mainRef} className="stitch-container stitch-main">
        <AnimatePresence
          mode="wait"
          initial={false}
          onExitComplete={() => {
            window.scrollTo({ top: 0, behavior: "auto" });
            setRevealEpoch((n) => n + 1);
          }}
        >
          {/* VIEW 1: OVERVIEW & LANDING */}
          {activeTab === "overview" && (
            <motion.div
              key="tab-overview"
              {...tabTransitionProps}
              className="flex flex-col gap-6"
            >
            {/* Banner Section */}
            <section className="w-full pt-1 anim-hero-banner">
              <div className="stitch-banner-frame w-full overflow-hidden rounded-3xl border border-[#d9c8f3]/80 shadow-[0_8px_24px_rgba(109,40,217,0.08)] relative">
                <picture>
                  <source
                    srcSet={process.env.PUBLIC_URL + "/banner.webp"}
                    type="image/webp"
                  />
                  <img
                    ref={bannerImgRef}
                    src={process.env.PUBLIC_URL + "/banner.png"}
                    alt="Innovation and Entrepreneurship Cell Ideathon Banner"
                    width={1983}
                    height={793}
                    decoding="async"
                    fetchPriority="high"
                    onLoad={() => setBannerLoaded(true)}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/banner.png";
                      setBannerLoaded(true);
                    }}
                    className={`w-full h-full object-cover block transition-opacity duration-300 ${bannerLoaded ? "opacity-100" : "opacity-0"
                      }`}
                  />
                </picture>
              </div>
            </section>

            {/* Hero Lockup */}
            <section className="relative flex flex-col items-center text-center px-2 py-2">
              <h1 className="stitch-hero-title font-syne uppercase font-extrabold tracking-tight">
                <StaggerText
                  animate={!heroPlayedRef.current}
                  textClassName="bg-gradient-to-br from-[#281b3c] via-[#6d28d9] to-[#8b5cf6] bg-clip-text text-transparent"
                  onComplete={() => {
                    heroPlayedRef.current = true;
                  }}
                >
                  IDEATHON 2026
                </StaggerText>
              </h1>
              <p className="font-space text-base sm:text-lg text-[#281b3c] font-bold tracking-tight mt-2 max-w-md">
                Transform Your Ideas Into Impact
              </p>
              <p className="text-sm text-[#625875] leading-relaxed mt-1.5 max-w-lg">
                Ideate, build, and pitch solutions that matter. Two-part showcase on 03.12.26 at E-113 — 5 minutes per team.
              </p>
            </section>

            {/* Quick Info Grid: 2 -> 4 cols on lg */}
            <section className="w-full flex flex-col gap-3">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    label: "Date & Venue",
                    value: "03.12.26 (E-113)",
                    icon: <Calendar className="w-[18px] h-[18px]" strokeWidth={1.75} />,
                    iconColor: "text-[#6d28d9]"
                  },
                  {
                    label: "Format",
                    value: "Two parts, by class timing",
                    icon: <Layers className="w-[18px] h-[18px]" strokeWidth={1.75} />,
                    iconColor: "text-[#8b5cf6]"
                  },
                  {
                    label: "Presentation Time",
                    value: "5 minutes per team",
                    icon: <Timer className="w-[18px] h-[18px]" strokeWidth={1.75} />,
                    iconColor: "text-[#6d28d9]"
                  },
                  {
                    label: "Results",
                    value: "End of Part 2",
                    icon: <Trophy className="w-[18px] h-[18px]" strokeWidth={1.75} />,
                    iconColor: "text-[#8b5cf6]"
                  }
                ].map((info, idx) => (
                  <div
                    key={info.label}
                    data-reveal
                    style={{ "--stagger-index": idx }}
                    className="reveal-card stitch-card stitch-card-hover p-3.5 flex items-center gap-3 min-w-0"
                  >
                    <div className={`w-9 h-9 rounded-xl bg-[#ede4ff] border border-[#d9c8f3]/60 flex items-center justify-center shrink-0 ${info.iconColor}`}>
                      {info.icon}
                    </div>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="font-space text-xs text-[#625875] uppercase tracking-wider font-semibold">
                        {info.label}
                      </span>
                      <span className="font-syne text-[#281b3c] font-bold text-sm leading-snug break-words">
                        {info.value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Session Allocation & Results Callout */}
              <div
                data-reveal
                style={{ "--stagger-index": 4 }}
                className="reveal-card stitch-card p-4 flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-space text-xs font-bold uppercase tracking-wider text-[#6d28d9] flex items-center gap-1.5">
                    <Clock className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    Session Allocation by Class Timing
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#ede4ff] border border-[#d9c8f3] text-xs font-space font-bold text-[#6d28d9]">
                    ITER, SOA • E-113
                  </span>
                </div>
                <p className="text-sm text-[#625875] leading-relaxed break-words">
                  Classes run in two sessions (<strong className="text-[#281b3c]">8:00 AM–1:00 PM</strong> and <strong className="text-[#281b3c]">1:50–6:50 PM</strong>). Students with evening classes attend <strong className="text-[#281b3c]">Part 1 (morning)</strong>; students with morning classes attend <strong className="text-[#281b3c]">Part 2 (afternoon)</strong>.
                </p>
                <div className="pt-2 border-t border-[#d9c8f3]/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#625875] flex items-center gap-1.5">
                    <Megaphone className="w-4 h-4 text-[#6d28d9] shrink-0" strokeWidth={1.75} />
                    Results declared at the end of Part 2
                  </span>
                  <button
                    type="button"
                    onClick={() => switchTab("schedule")}
                    className="min-h-[44px] px-1 font-space font-bold text-[#6d28d9] hover:underline bg-transparent border-none cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>View Schedule</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            </section>

            {/* Real Event Stats Counters (below the 4 info cards) */}
            <section className="w-full" aria-label="Event Snapshot Numbers">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {EVENT_STATS.map((stat, idx) => (
                  <div
                    key={stat.label}
                    data-reveal
                    style={{ "--stagger-index": idx }}
                    className="reveal-card stitch-card p-4 flex flex-col items-center text-center gap-1 min-w-0"
                  >
                    <div className="font-syne text-2xl sm:text-3xl font-extrabold text-[#6d28d9] leading-none">
                      <StatsCounter
                        value={stat.value}
                        hasPlayed={statsPlayedRef.current}
                        onComplete={() => {
                          statsPlayedRef.current = true;
                        }}
                      />
                    </div>
                    <span className="font-space text-xs font-semibold uppercase tracking-wider text-[#625875] break-words">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* 5-Step Express Pathway */}
            <section className="flex flex-col w-full mt-1">
              <div className="flex items-end justify-between mb-3">
                <div>
                  <span className="font-space text-[#6d28d9] uppercase tracking-widest font-bold text-xs">
                    Application Blueprint
                  </span>
                  <h2 className="font-syne text-lg sm:text-xl text-[#281b3c] font-bold tracking-tight">
                    5-Step Express Pathway
                  </h2>
                </div>
              </div>

              <div className="relative flex flex-col space-y-2.5">
                <div className="stepper-trail-line" />

                {[
                  { step: "01", title: "Personal Information", desc: "Registration ID, Department & Academic Year credentials.", num: 1 },
                  { step: "02", title: "Team Formation", desc: "Register solo or assemble a squad of up to 4 innovators.", num: 2 },
                  { step: "03", title: "Your Pitch", desc: "Target domain track, core problem statement & tech solution.", num: 3 },
                  { step: "04", title: "Credentials & Links", desc: "GitHub profiles, portfolio links & past project highlights.", num: 4 },
                  { step: "05", title: "Review & Ref ID", desc: "Instant verification & generate your unique Applicant Pass.", num: 5 }
                ].map((item, idx) => (
                  <div
                    key={item.step}
                    data-reveal
                    style={{ "--stagger-index": idx }}
                    className="reveal-card relative z-10 p-4 rounded-2xl bg-white/90 backdrop-blur-sm border border-[#d9c8f3] shadow-sm flex items-start gap-3.5"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#6d28d9] text-white flex items-center justify-center font-space text-xs font-bold shrink-0 shadow-md shadow-[#6d28d9]/25">
                      {item.num}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="font-syne text-sm text-[#281b3c] font-bold break-words">{item.title}</h3>
                        <span className="font-space text-xs text-[#6d28d9] font-semibold uppercase tracking-wider shrink-0">
                          Step {item.step}
                        </span>
                      </div>
                      <p className="text-sm text-[#625875] mt-1 leading-snug break-words">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Perks Section: 1 -> sm:2 -> lg:3 cols */}
            <section className="flex flex-col w-full mt-1">
              <div className="mb-3">
                <span className="font-space text-[#6d28d9] uppercase tracking-widest font-bold text-xs">
                  Why Join The Sprint
                </span>
                <h2 className="font-syne text-lg sm:text-xl text-[#281b3c] font-bold tracking-tight">
                  Perks That Accelerate You
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  {
                    title: "Direct Tech Mentorship",
                    desc: "1-on-1 office hours with senior engineers, founders, and product designers ready to debug architecture and polish pitches.",
                    icon: <Sparkles className="w-5 h-5" strokeWidth={1.75} />,
                    iconColor: "text-[#6d28d9]"
                  },
                  {
                    title: "Grand Pool",
                    desc: "Cash bounties & pro developer credits for winning teams.",
                    icon: <Trophy className="w-5 h-5" strokeWidth={1.75} />,
                    iconColor: "text-[#6d28d9]"
                  },
                  {
                    title: "Fast-Track",
                    desc: "Direct entry to the college incubator & venture mentorship.",
                    icon: <Rocket className="w-5 h-5" strokeWidth={1.75} />,
                    iconColor: "text-[#8b5cf6]"
                  }
                ].map((perk, idx) => (
                  <GlowBorderCard
                    key={perk.title}
                    data-reveal
                    style={{ "--stagger-index": idx }}
                    className="reveal-card min-w-0"
                    contentClassName="p-4 flex flex-col gap-3 min-w-0"
                  >
                    <div className={`w-10 h-10 rounded-2xl bg-[#ede4ff] border border-[#d9c8f3]/60 flex items-center justify-center shrink-0 ${perk.iconColor}`}>
                      {perk.icon}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-syne text-[#281b3c] font-bold text-sm break-words">{perk.title}</h3>
                      <p className="text-sm text-[#625875] mt-1 leading-relaxed break-words">
                        {perk.desc}
                      </p>
                    </div>
                  </GlowBorderCard>
                ))}
              </div>
            </section>

            {/* Motivational Quote Callout */}
            <div
              data-reveal
              style={{ "--stagger-index": 0 }}
              className="reveal-card p-4 rounded-2xl bg-white/85 backdrop-blur-sm border border-[#d9c8f3] flex items-center gap-3 shadow-sm"
            >
              <div className="w-9 h-9 rounded-xl bg-[#ede4ff] flex items-center justify-center text-[#6d28d9] shrink-0">
                <Lightbulb className="w-[18px] h-[18px]" strokeWidth={1.75} />
              </div>
              <p className="text-sm text-[#281b3c] font-medium italic leading-snug break-words">
                &ldquo;Pitch your boldest intuition. Five minutes on stage to turn a spark into lasting impact.&rdquo;
              </p>
            </div>

            {/* In-flow Overview CTA (never overlaps content above it) */}
            <div className="pt-2">
              <AnimatedButton
                onClick={startRegistrationFromOverview}
                className="w-full max-w-md mx-auto flex py-3.5 px-5 uppercase tracking-wide"
              >
                <span>START REGISTRATION</span>
                <ArrowRight className="w-[18px] h-[18px]" strokeWidth={1.75} />
              </AnimatedButton>
            </div>

            <div className="h-4 shrink-0" aria-hidden="true" />
            </motion.div>
          )}

          {/* VIEW 2: MULTI-STEP REGISTRATION FORM */}
          {activeTab === "registration" && (
            <motion.div
              key="tab-registration"
              {...tabTransitionProps}
              className="flex flex-col gap-5 w-full"
            >
            {/* Step Progress Milestone Indicator + Animated Progress Bar */}
            {!submissionSuccess && (
              <div className="stitch-card p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 sm:hidden">
                  <span className="font-space text-xs font-bold uppercase tracking-wider text-[#6d28d9]">
                    Step {currentStep} of 5 - {currentStepMeta.shortLabel}
                  </span>
                  <span className="text-xs font-space font-semibold text-[#625875]">
                    {Math.round((currentStep / 5) * 100)}%
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1">
                  {STEP_META.map((s) => {
                    const completed = isStepComplete(s.n);
                    const allowed = canJumpToStep(s.n);
                    return (
                      <button
                        key={s.n}
                        type="button"
                        disabled={!allowed && currentStep !== s.n}
                        onClick={() => allowed && goToStep(s.n)}
                        className={`stitch-touch-target flex items-center gap-1.5 px-1.5 rounded-lg transition-all bg-transparent border-none ${currentStep === s.n
                            ? "text-[#6d28d9] font-bold"
                            : completed
                              ? "text-[#6d28d9] font-semibold cursor-pointer"
                              : allowed
                                ? "text-[#625875] font-medium cursor-pointer"
                                : "text-[#7b7486] font-medium cursor-default opacity-80"
                          }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full text-xs font-space flex items-center justify-center font-bold shrink-0 ${currentStep === s.n
                              ? "bg-[#6d28d9] text-white shadow-sm"
                              : completed
                                ? "bg-[#ede4ff] text-[#6d28d9]"
                                : "bg-[#ede4ff] text-[#7b7486]"
                            }`}
                        >
                          {completed ? "✓" : s.n}
                        </span>
                        <span className="text-xs font-space hidden sm:inline">{s.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>

                <div
                  className="w-full h-1.5 rounded-full bg-[#ede4ff] overflow-hidden"
                  role="progressbar"
                  aria-valuenow={currentStep}
                  aria-valuemin={1}
                  aria-valuemax={5}
                  aria-label="Registration step progress"
                >
                  <div
                    className="stitch-progress-fill h-full rounded-full bg-[#6d28d9]"
                    style={{ width: `${(currentStep / 5) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Global API Error Message if any */}
            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#ba1a1a]/10 border border-[#ba1a1a]/30 text-[#ba1a1a] text-sm font-semibold flex items-center gap-2"
              >
                <AlertCircle className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Validation Error Summary at top of current step */}
            {!submissionSuccess && activeErrorEntries.length > 0 && (
              <div
                role="alert"
                className="p-4 rounded-xl bg-[#ba1a1a]/10 border border-[#ba1a1a]/30 text-[#ba1a1a] flex flex-col gap-2"
              >
                <div className="flex items-center gap-2 text-sm font-bold">
                  <AlertCircle className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} />
                  <span>
                    Please fix {activeErrorEntries.length}{" "}
                    {activeErrorEntries.length === 1 ? "issue" : "issues"} before continuing:
                  </span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-xs font-medium m-0">
                  {activeErrorEntries.map(([key, msg]) => (
                    <li key={key}>
                      <button
                        type="button"
                        onClick={() => focusFieldByKey(key)}
                        className="text-left underline bg-transparent border-none p-0 text-[#ba1a1a] font-medium cursor-pointer"
                      >
                        {msg}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* STEP 1: Personal Information */}
            {currentStep === 1 && (
              <section
                key={`step-1-${stepDirection}`}
                className={`${stepDirection === "forward" ? "anim-step-forward" : "anim-step-backward"
                  } stitch-card p-5 sm:p-6 flex flex-col gap-4`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#d9c8f3]/60 gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-xs font-space font-bold bg-[#ede4ff] text-[#6d28d9] border border-[#d9c8f3]">
                      STEP 01
                    </span>
                    <h2 className="text-base sm:text-lg font-syne font-bold text-[#281b3c]">
                      Personal Information
                    </h2>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#6d28d9]/10 text-xs font-space font-bold text-[#6d28d9]">
                    REQUIRED
                  </span>
                </div>

                {/* Full Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="fullName">
                    Full Name <span className="text-[#6d28d9]">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <User className="w-[18px] h-[18px] absolute left-3 text-[#625875] pointer-events-none" strokeWidth={1.75} />
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      placeholder="e.g. Ada Lovelace"
                      value={formData.fullName}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.fullName)}
                      className={`stitch-input with-icon ${errors.fullName ? "stitch-input-error" : ""}`}
                    />
                  </div>
                  {errors.fullName && <p className="text-xs text-[#ba1a1a] mt-0.5">{errors.fullName}</p>}
                </div>

                {/* Email Address */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-baseline gap-2 flex-wrap">
                    <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="email">
                      College Email Address <span className="text-[#6d28d9]">*</span>
                    </label>
                    <span className="text-xs text-[#625875]">University email preferred</span>
                  </div>
                  <div className="relative flex items-center">
                    <Mail className="w-[18px] h-[18px] absolute left-3 text-[#625875] pointer-events-none" strokeWidth={1.75} />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="e.g. ada@soa.ac.in"
                      value={formData.email}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.email)}
                      className={`stitch-input with-icon ${errors.email ? "stitch-input-error" : ""}`}
                    />
                  </div>
                  {errors.email && <p className="text-xs text-[#ba1a1a] mt-0.5">{errors.email}</p>}
                </div>

                {/* Phone Number */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="phone">
                    Phone Number <span className="text-[#6d28d9]">*</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="bg-[#ede4ff] border border-[#d9c8f3] rounded-xl px-3 min-h-[44px] flex items-center text-[#281b3c] text-xs font-space font-bold shrink-0">
                      +91
                    </div>
                    <div className="relative flex-1 flex items-center min-w-0">
                      <Phone className="w-[18px] h-[18px] absolute left-3 text-[#625875] pointer-events-none" strokeWidth={1.75} />
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="98765 43210"
                        value={formData.phone}
                        onChange={handleChange}
                        aria-invalid={Boolean(errors.phone)}
                        className={`stitch-input with-icon ${errors.phone ? "stitch-input-error" : ""}`}
                      />
                    </div>
                  </div>
                  {errors.phone && <p className="text-xs text-[#ba1a1a] mt-0.5">{errors.phone}</p>}
                </div>

                {/* College (Host Locked) */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-baseline gap-2 flex-wrap">
                    <span className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]">
                      College / Institute
                    </span>
                    <span className="text-xs text-[#6d28d9] font-space font-semibold flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" strokeWidth={1.75} />
                      Locked to Host Campus
                    </span>
                  </div>
                  <div className="flex items-center justify-between bg-[#faf7ff] border border-[#d9c8f3] rounded-xl px-3.5 py-2.5 min-h-[44px] text-sm text-[#281b3c] gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <GraduationCap className="w-[18px] h-[18px] text-[#6d28d9] shrink-0" strokeWidth={1.75} />
                      <span className="font-semibold break-words">ITER, Siksha &apos;O&apos; Anusandhan</span>
                    </div>
                    <BadgeCheck className="w-[18px] h-[18px] text-[#625875] shrink-0" strokeWidth={1.75} />
                  </div>
                </div>

                {/* Registration ID */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="studentId">
                    Student Registration ID <span className="text-[#6d28d9]">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <IdCard className="w-[18px] h-[18px] absolute left-3 text-[#625875] pointer-events-none" strokeWidth={1.75} />
                    <input
                      id="studentId"
                      name="studentId"
                      type="text"
                      placeholder="e.g. 2141019284"
                      value={formData.studentId}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.studentId)}
                      className={`stitch-input with-icon uppercase ${errors.studentId ? "stitch-input-error" : ""}`}
                    />
                  </div>
                  {errors.studentId && <p className="text-xs text-[#ba1a1a] mt-0.5">{errors.studentId}</p>}
                </div>

                {/* Department / Branch */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="branch">
                    Department / Branch <span className="text-[#6d28d9]">*</span>
                  </label>
                  <div className="stitch-dropdown relative flex items-center">
                    <GitBranch className="w-[18px] h-[18px] absolute left-3 text-[#625875] pointer-events-none" strokeWidth={1.75} />
                    <select
                      id="branch"
                      name="branch"
                      value={formData.branch}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.branch)}
                      className={`stitch-input with-icon ${errors.branch ? "stitch-input-error" : ""}`}
                    >
                      <option value="">Select your academic branch</option>
                      {BRANCH_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-[18px] h-[18px] absolute right-3 text-[#625875] pointer-events-none" strokeWidth={1.75} />
                  </div>
                  {errors.branch && <p className="text-xs text-[#ba1a1a] mt-0.5">{errors.branch}</p>}
                </div>

                {/* Year of Study */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]">
                    Year of Study <span className="text-[#6d28d9]">*</span>
                  </span>
                  <div
                    id="yearOfStudy-group"
                    tabIndex={-1}
                    className={`grid grid-cols-2 sm:grid-cols-3 gap-2 rounded-xl outline-none ${errors.yearOfStudy ? "ring-1 ring-[#ba1a1a] p-1.5" : ""
                      }`}
                  >
                    {YEAR_OPTIONS.map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => {
                          setFormData((p) => ({ ...p, yearOfStudy: yr }));
                          clearError("yearOfStudy");
                        }}
                        className={`min-h-[44px] py-2 px-3 rounded-xl text-xs font-space font-semibold transition-all border cursor-pointer ${formData.yearOfStudy === yr
                            ? "bg-[#6d28d9] text-white border-[#6d28d9] shadow-sm"
                            : "bg-[#faf7ff] text-[#281b3c] border-[#d9c8f3] hover:bg-[#ede4ff]"
                          } ${yr.includes("Postgraduate") ? "col-span-2 sm:col-span-2" : ""}`}
                      >
                        {yr}
                      </button>
                    ))}
                  </div>
                  {errors.yearOfStudy && <p className="text-xs text-[#ba1a1a] mt-0.5">{errors.yearOfStudy}</p>}
                </div>

                {/* Action buttons */}
                <div className="flex items-center justify-between pt-3 border-t border-[#d9c8f3]/60 gap-3">
                  <button
                    type="button"
                    onClick={() => switchTab("overview")}
                    className="stitch-btn-secondary w-1/3"
                  >
                    <span>Overview</span>
                  </button>
                  <AnimatedButton
                    onClick={goToNextStep}
                    className="w-2/3"
                  >
                    <span>Next: Team Formation</span>
                    <ArrowRight className="w-[17px] h-[17px]" strokeWidth={1.75} />
                  </AnimatedButton>
                </div>
              </section>
            )}

            {/* STEP 2: Team Formation */}
            {currentStep === 2 && (
              <section
                key={`step-2-${stepDirection}`}
                className={`${stepDirection === "forward" ? "anim-step-forward" : "anim-step-backward"
                  } stitch-card p-5 sm:p-6 flex flex-col gap-4`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#d9c8f3]/60 gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-xs font-space font-bold bg-[#ede4ff] text-[#6d28d9] border border-[#d9c8f3]">
                      STEP 02
                    </span>
                    <h2 className="text-base sm:text-lg font-syne font-bold text-[#281b3c]">
                      Team Formation
                    </h2>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#ede4ff] border border-[#d9c8f3] text-xs font-space font-semibold text-[#6d28d9]">
                    1 - 4 MEMBERS
                  </span>
                </div>

                {/* Solo vs Squad Selector Cards */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]">
                    Participation Mode <span className="text-[#6d28d9]">*</span>
                  </span>
                  <div
                    id="participationType-group"
                    tabIndex={-1}
                    className={`grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl outline-none ${errors.participationType ? "ring-1 ring-[#ba1a1a] p-1.5" : ""
                      }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setFormData((p) => ({ ...p, participationType: "individual" }));
                        clearError("participationType");
                        clearError("teamName");
                      }}
                      className={`min-h-[44px] p-3.5 rounded-xl border text-left transition-all flex flex-col gap-2 cursor-pointer ${formData.participationType === "individual"
                          ? "border-2 border-[#6d28d9] bg-[#ede4ff] shadow-sm"
                          : "border-[#d9c8f3] bg-[#faf7ff] hover:bg-[#ede4ff]"
                        }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="p-1.5 rounded-lg bg-[#6d28d9] text-white w-fit">
                          <User className="w-[17px] h-[17px]" strokeWidth={1.75} />
                        </div>
                        {formData.participationType === "individual" && (
                          <CheckCircle2 className="w-[18px] h-[18px] text-[#6d28d9]" strokeWidth={1.75} />
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-syne font-bold text-[#281b3c]">Solo Hacker</div>
                        <div className="text-xs text-[#625875]">Compete individually</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setFormData((p) => ({ ...p, participationType: "team" }));
                        clearError("participationType");
                      }}
                      className={`min-h-[44px] p-3.5 rounded-xl border text-left transition-all flex flex-col gap-2 cursor-pointer ${formData.participationType === "team"
                          ? "border-2 border-[#6d28d9] bg-[#ede4ff] shadow-sm"
                          : "border-[#d9c8f3] bg-[#faf7ff] hover:bg-[#ede4ff]"
                        }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="p-1.5 rounded-lg bg-[#6d28d9] text-white w-fit">
                          <Users className="w-[17px] h-[17px]" strokeWidth={1.75} />
                        </div>
                        {formData.participationType === "team" && (
                          <CheckCircle2 className="w-[18px] h-[18px] text-[#6d28d9]" strokeWidth={1.75} />
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-syne font-bold text-[#6d28d9]">Team / Squad</div>
                        <div className="text-xs text-[#625875]">2 to 4 collaborators</div>
                      </div>
                    </button>
                  </div>
                  {errors.participationType && (
                    <p className="text-xs text-[#ba1a1a] mt-0.5">{errors.participationType}</p>
                  )}
                </div>

                {/* Team Form Fields */}
                {formData.participationType === "team" && (
                  <div className="flex flex-col gap-4 mt-1">
                    {/* Team Name */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between items-baseline gap-2 flex-wrap">
                        <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="teamName">
                          Team Name <span className="text-[#6d28d9]">*</span>
                        </label>
                        <span className="text-xs text-[#625875]">Visible on event roster</span>
                      </div>
                      <div className="relative flex items-center">
                        <Flag className="w-[18px] h-[18px] absolute left-3 text-[#625875] pointer-events-none" strokeWidth={1.75} />
                        <input
                          id="teamName"
                          name="teamName"
                          type="text"
                          placeholder="e.g. CyberFunk Crew"
                          value={formData.teamName}
                          onChange={handleChange}
                          aria-invalid={Boolean(errors.teamName)}
                          className={`stitch-input with-icon ${errors.teamName ? "stitch-input-error" : ""}`}
                        />
                      </div>
                      {errors.teamName && <p className="text-xs text-[#ba1a1a] mt-0.5">{errors.teamName}</p>}
                    </div>

                    {/* Teammates List */}
                    <div className="flex flex-col gap-2.5">
                      <div className="flex justify-between items-center px-0.5 gap-2 flex-wrap">
                        <span className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]">
                          Teammates ({formData.teammates.length} Added)
                        </span>
                        <span className="text-xs text-[#625875]">Max 4 total (You + 3)</span>
                      </div>

                      {formData.teammates.map((mate, idx) => (
                        <div key={idx} className="p-3.5 rounded-xl border border-[#d9c8f3] bg-[#faf7ff] flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-[#6d28d9] text-white text-xs font-space font-bold flex items-center justify-center">
                                {idx + 1}
                              </span>
                              <span className="text-sm font-syne font-bold text-[#281b3c]">
                                Teammate #{idx + 1}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeTeammate(idx)}
                              className="min-w-[44px] min-h-[44px] rounded-lg bg-white border border-[#d9c8f3] hover:border-[#ba1a1a] text-[#625875] hover:text-[#ba1a1a] flex items-center justify-center transition-all cursor-pointer"
                              title="Remove teammate"
                              aria-label={`Remove Teammate #${idx + 1}`}
                            >
                              <X className="w-4 h-4" strokeWidth={1.75} />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="flex flex-col gap-1">
                              <label
                                htmlFor={`teammate-name-${idx}`}
                                className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]"
                              >
                                Full Name
                              </label>
                              <input
                                id={`teammate-name-${idx}`}
                                type="text"
                                placeholder="e.g. Grace Hopper"
                                value={mate.name}
                                onChange={(e) => handleTeammateChange(idx, "name", e.target.value)}
                                className="stitch-input"
                              />
                            </div>
                            <div className="flex flex-col gap-1">
                              <label
                                htmlFor={`teammate_${idx}_email`}
                                className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]"
                              >
                                Email Address
                              </label>
                              <input
                                id={`teammate_${idx}_email`}
                                type="email"
                                placeholder="e.g. teammate@soa.ac.in"
                                value={mate.email}
                                onChange={(e) => handleTeammateChange(idx, "email", e.target.value)}
                                aria-invalid={Boolean(errors[`teammate_${idx}_email`])}
                                className={`stitch-input ${errors[`teammate_${idx}_email`] ? "stitch-input-error" : ""
                                  }`}
                              />
                            </div>
                          </div>
                          {errors[`teammate_${idx}_email`] && (
                            <p className="text-xs text-[#ba1a1a]">{errors[`teammate_${idx}_email`]}</p>
                          )}
                        </div>
                      ))}

                      {formData.teammates.length < 3 && (
                        <button
                          type="button"
                          onClick={addTeammate}
                          className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-white border border-dashed border-[#d9c8f3] hover:border-[#6d28d9] text-[#6d28d9] font-space text-xs font-bold uppercase tracking-wider hover:bg-[#ede4ff] transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" strokeWidth={1.75} />
                          <span>Add Teammate #{formData.teammates.length + 1} (Optional)</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {formData.participationType === "individual" && (
                  <div className="p-4 rounded-xl border border-[#d9c8f3] bg-[#faf7ff] text-center flex flex-col items-center gap-2 mt-1">
                    <div className="p-2 rounded-full bg-[#ede4ff] text-[#6d28d9]">
                      <User className="w-5 h-5" strokeWidth={1.75} />
                    </div>
                    <h3 className="text-sm font-syne font-bold text-[#281b3c]">Participating Solo</h3>
                    <p className="text-sm text-[#625875] max-w-md leading-relaxed">
                      You will represent your project independently. You can also recruit or connect with other creators during orientation.
                    </p>
                  </div>
                )}

                {/* Step Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-[#d9c8f3]/60 gap-3">
                  <button type="button" onClick={goToPrevStep} className="stitch-btn-secondary w-1/3">
                    <ArrowLeft className="w-[17px] h-[17px]" strokeWidth={1.75} />
                    <span>Back</span>
                  </button>
                  <AnimatedButton onClick={goToNextStep} className="w-2/3">
                    <span>Next: Project &amp; Track</span>
                    <ArrowRight className="w-[17px] h-[17px]" strokeWidth={1.75} />
                  </AnimatedButton>
                </div>
              </section>
            )}

            {/* STEP 3: Project & Track Details */}
            {currentStep === 3 && (
              <section
                key={`step-3-${stepDirection}`}
                className={`${stepDirection === "forward" ? "anim-step-forward" : "anim-step-backward"
                  } stitch-card p-5 sm:p-6 flex flex-col gap-4`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#d9c8f3]/60 gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-xs font-space font-bold bg-[#ede4ff] text-[#6d28d9] border border-[#d9c8f3]">
                      STEP 03
                    </span>
                    <h2 className="text-base sm:text-lg font-syne font-bold text-[#281b3c]">
                      Project &amp; Track
                    </h2>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#6d28d9]/10 text-xs font-space font-bold text-[#6d28d9]">
                    THE PITCH
                  </span>
                </div>

                {/* Project Title */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-baseline gap-2 flex-wrap">
                    <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="ideaTitle">
                      Project Title <span className="text-[#6d28d9]">*</span>
                    </label>
                    <span className="text-xs text-[#625875]">Max 70 chars</span>
                  </div>
                  <input
                    id="ideaTitle"
                    name="ideaTitle"
                    type="text"
                    maxLength={70}
                    placeholder="e.g. AuraFlow - Decentralized Clean Energy Grid"
                    value={formData.ideaTitle}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.ideaTitle)}
                    className={`stitch-input ${errors.ideaTitle ? "stitch-input-error" : ""}`}
                  />
                  {errors.ideaTitle && <p className="text-xs text-[#ba1a1a] mt-0.5">{errors.ideaTitle}</p>}
                </div>

                {/* Track Selector: 1 -> sm:2 -> lg:3 cols, no truncation */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center gap-2 flex-wrap">
                    <span className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]">
                      Select Challenge Track <span className="text-[#6d28d9]">*</span>
                    </span>
                    <span className="text-xs text-[#625875]">1 Primary Track</span>
                  </div>

                  <div
                    id="domain-group"
                    tabIndex={-1}
                    className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 rounded-xl outline-none ${errors.domain ? "ring-1 ring-[#ba1a1a] p-1.5" : ""
                      }`}
                  >
                    {TRACK_CARDS.map((tr) => (
                      <button
                        key={tr.id}
                        type="button"
                        onClick={() => {
                          setFormData((p) => ({ ...p, domain: tr.title }));
                          clearError("domain");
                        }}
                        className={`track-card-btn stitch-card-hover min-w-0 ${formData.domain === tr.title ? "selected" : ""}`}
                      >
                        <div
                          className={`p-1.5 rounded-lg shrink-0 ${formData.domain === tr.title ? "bg-[#6d28d9] text-white" : "bg-[#ede4ff] text-[#6d28d9]"
                            }`}
                        >
                          {tr.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-sm font-syne font-bold leading-snug break-words ${formData.domain === tr.title ? "text-[#6d28d9]" : "text-[#281b3c]"
                              }`}
                          >
                            {tr.title}
                          </div>
                          <div className="text-xs text-[#625875] mt-0.5 leading-snug line-clamp-2 break-words">
                            {tr.desc}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                  {errors.domain && <p className="text-xs text-[#ba1a1a] mt-0.5">{errors.domain}</p>}
                </div>

                {/* Problem Statement */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-baseline gap-2 flex-wrap">
                    <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="problemStatement">
                      Problem Statement <span className="text-[#6d28d9]">*</span>
                    </label>
                    <span className="text-xs text-[#625875]">Who is impacted &amp; what fails currently</span>
                  </div>
                  <textarea
                    id="problemStatement"
                    name="problemStatement"
                    rows={3}
                    placeholder="State the core pain point, affected audience, and gaps in present alternatives..."
                    value={formData.problemStatement}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.problemStatement)}
                    className={`stitch-input leading-relaxed ${errors.problemStatement ? "stitch-input-error" : ""}`}
                  />
                  {errors.problemStatement && (
                    <p className="text-xs text-[#ba1a1a] mt-0.5">{errors.problemStatement}</p>
                  )}
                </div>

                {/* Proposed Solution */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-baseline gap-2 flex-wrap">
                    <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="proposedSolution">
                      Proposed Technical Solution <span className="text-[#6d28d9]">*</span>
                    </label>
                    <span className="text-xs text-[#625875]">Core mechanism &amp; uniqueness</span>
                  </div>
                  <textarea
                    id="proposedSolution"
                    name="proposedSolution"
                    rows={3}
                    placeholder="Describe how your product/solution works and what sets it apart..."
                    value={formData.proposedSolution}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.proposedSolution)}
                    className={`stitch-input leading-relaxed ${errors.proposedSolution ? "stitch-input-error" : ""}`}
                  />
                  {errors.proposedSolution && (
                    <p className="text-xs text-[#ba1a1a] mt-0.5">{errors.proposedSolution}</p>
                  )}
                </div>

                {/* Tech Chips */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-baseline gap-2 flex-wrap">
                    <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="technologies">
                      Technologies Planned
                    </label>
                    <span className="text-xs text-[#625875]">Tap to select or type below</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_TECHS.map((tech) => {
                      const selected = selectedTechTokens.includes(tech);
                      return (
                        <button
                          key={tech}
                          type="button"
                          onClick={() => toggleTechnology(tech)}
                          className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-space font-semibold transition-all border cursor-pointer ${selected
                              ? "bg-[#6d28d9] text-white border-[#6d28d9]"
                              : "bg-[#faf7ff] text-[#281b3c] border-[#d9c8f3] hover:bg-[#ede4ff]"
                            }`}
                        >
                          {tech}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    id="technologies"
                    name="technologies"
                    type="text"
                    placeholder="Or enter custom stack (e.g. PyTorch, Rust, Solidity)"
                    value={formData.technologies}
                    onChange={handleChange}
                    className="stitch-input mt-1"
                  />
                </div>

                {/* Step Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-[#d9c8f3]/60 gap-3">
                  <button type="button" onClick={goToPrevStep} className="stitch-btn-secondary w-1/3">
                    <ArrowLeft className="w-[17px] h-[17px]" strokeWidth={1.75} />
                    <span>Back</span>
                  </button>
                  <AnimatedButton onClick={goToNextStep} className="w-2/3">
                    <span>Next: Links &amp; Profiles</span>
                    <ArrowRight className="w-[17px] h-[17px]" strokeWidth={1.75} />
                  </AnimatedButton>
                </div>
              </section>
            )}

            {/* STEP 4: Experience & Profiles */}
            {currentStep === 4 && (
              <section
                key={`step-4-${stepDirection}`}
                className={`${stepDirection === "forward" ? "anim-step-forward" : "anim-step-backward"
                  } stitch-card p-5 sm:p-6 flex flex-col gap-4`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#d9c8f3]/60 gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-xs font-space font-bold bg-[#ede4ff] text-[#6d28d9] border border-[#d9c8f3]">
                      STEP 04
                    </span>
                    <h2 className="text-base sm:text-lg font-syne font-bold text-[#281b3c]">
                      Experience &amp; Profiles
                    </h2>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#ede4ff] text-xs font-space font-bold text-[#6d28d9]">
                    OPTIONAL
                  </span>
                </div>

                <p className="text-sm text-[#625875] leading-relaxed">
                  Help mentors and evaluation panels understand your engineering background. First-time builders are enthusiastically supported!
                </p>

                {/* GitHub */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="githubUrl">
                    GitHub / GitLab URL
                  </label>
                  <div className="relative flex items-center">
                    <Code2 className="w-[18px] h-[18px] absolute left-3 text-[#625875] pointer-events-none" strokeWidth={1.75} />
                    <input
                      id="githubUrl"
                      name="githubUrl"
                      type="url"
                      placeholder="https://github.com/username"
                      value={formData.githubUrl}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.githubUrl)}
                      className={`stitch-input with-icon ${errors.githubUrl ? "stitch-input-error" : ""}`}
                    />
                  </div>
                  {errors.githubUrl && <p className="text-xs text-[#ba1a1a] mt-0.5">{errors.githubUrl}</p>}
                </div>

                {/* LinkedIn */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-space font-bold uppercase tracking-wider text-[#281b3c]" htmlFor="linkedinUrl">
                    LinkedIn Profile
                  </label>
                  <div className="relative flex items-center">
                    <Link2 className="w-[18px] h-[18px] absolute left-3 text-[#625875] pointer-events-none" strokeWidth={1.75} />
                    <input
                      id="linkedinUrl"
                      name="linkedinUrl"
                      type="url"
                      placeholder="https://linkedin.com/in/username"
                      value={formData.linkedinUrl}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.linkedinUrl)}
                      className={`stitch-input with-icon ${errors.linkedinUrl ? "stitch-input-error" : ""}`}
                    />
                  </div>
                  {errors.linkedinUrl && <p className="text-xs text-[#ba1a1a] mt-0.5">{errors.linkedinUrl}</p>}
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
                  <div className="flex items-center gap-1.5 text-xs text-[#625875] mt-1">
                    <Info className="w-4 h-4 text-[#6d28d9] shrink-0" strokeWidth={1.75} />
                    <span>No prior hackathon experience is mandatory.</span>
                  </div>
                </div>

                {/* Step Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-[#d9c8f3]/60 gap-3">
                  <button type="button" onClick={goToPrevStep} className="stitch-btn-secondary w-1/3">
                    <ArrowLeft className="w-[17px] h-[17px]" strokeWidth={1.75} />
                    <span>Back</span>
                  </button>
                  <AnimatedButton onClick={goToNextStep} className="w-2/3">
                    <span>Next: Review &amp; Submit</span>
                    <ArrowRight className="w-[17px] h-[17px]" strokeWidth={1.75} />
                  </AnimatedButton>
                </div>
              </section>
            )}

            {/* STEP 5: Final Verification & Pass Preview */}
            {currentStep === 5 && !submissionSuccess && (
              <div
                key={`step-5-${stepDirection}`}
                className={`${stepDirection === "forward" ? "anim-step-forward" : "anim-step-backward"
                  } flex flex-col gap-5`}
              >
                <section className="flex flex-col gap-1.5">
                  <div className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full bg-[#ede4ff] border border-[#d9c8f3] text-[#6d28d9]">
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span className="text-xs font-space font-bold tracking-widest uppercase">STEP 05</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-syne font-bold text-[#281b3c]">
                    Final Verification
                  </h2>
                  <p className="text-sm text-[#625875]">
                    Review all submitted credentials and project details before generating your official registration pass.
                  </p>
                </section>

                {/* Official Pass Preview Ticket */}
                <div className="stitch-card overflow-hidden shadow-card">
                  {/* Ticket Header Strip */}
                  <div className="bg-gradient-to-r from-[#ede4ff] via-[#f5f0ff] to-[#ede4ff] px-4 py-3 border-b border-[#d9c8f3] flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-white border border-[#d9c8f3] flex items-center justify-center text-[#6d28d9] shadow-sm shrink-0">
                        <Ticket className="w-[18px] h-[18px]" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-xs font-space font-bold text-[#6d28d9] uppercase tracking-wider">
                          OFFICIAL PARTICIPANT PASS PREVIEW
                        </span>
                        <span className="text-sm font-syne font-bold text-[#281b3c]">
                          IDEATHON 2026
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-space font-bold text-[#6d28d9] bg-white px-2.5 py-1 rounded-full border border-[#d9c8f3] shadow-sm shrink-0">
                      ITER • SOA
                    </span>
                  </div>

                  {/* Ticket Content */}
                  <div className="p-4 flex flex-col gap-3.5">
                    {/* Lead Applicant Box */}
                    <div className="bg-[#faf7ff] border border-[#d9c8f3] rounded-xl p-3.5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-space font-bold uppercase tracking-wider text-[#625875] flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-[#6d28d9]" strokeWidth={1.75} />
                          Lead Applicant
                        </span>
                        <button
                          type="button"
                          onClick={() => goToStep(1)}
                          className="min-h-[44px] px-2 text-xs font-space font-bold text-[#6d28d9] hover:underline bg-transparent border-none cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#ede4ff] border border-[#d9c8f3] flex items-center justify-center text-[#6d28d9] font-syne font-bold text-xs shrink-0">
                          {getInitials(formData.fullName)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-syne font-bold text-[#281b3c] break-words">
                            {formData.fullName || "Participant Name"}
                          </h3>
                          <p className="text-xs text-[#625875] mt-1 break-words leading-relaxed">
                            <span>ID: {formData.studentId || "N/A"}</span>
                            {" • "}
                            <span>{formData.branch || "Branch"}</span>
                            {formData.yearOfStudy ? ` (${formData.yearOfStudy})` : ""}
                          </p>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#625875] mt-2 pt-2 border-t border-[#d9c8f3]">
                            <span className="break-all">{formData.email}</span>
                            <span>{formData.phone}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Team Roster Box */}
                    <div className="bg-[#faf7ff] border border-[#d9c8f3] rounded-xl p-3.5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-space font-bold uppercase tracking-wider text-[#625875] flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#6d28d9]" strokeWidth={1.75} />
                          {formData.participationType === "team" ? "Team / Squad Roster" : "Participation Mode"}
                        </span>
                        <button
                          type="button"
                          onClick={() => goToStep(2)}
                          className="min-h-[44px] px-2 text-xs font-space font-bold text-[#6d28d9] hover:underline bg-transparent border-none cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                      <div className="flex items-center justify-between pb-1.5 gap-2 flex-wrap">
                        <span className="text-sm font-syne font-bold text-[#281b3c] break-words">
                          {formData.participationType === "team" ? formData.teamName || "Squad" : "Solo Hacker"}
                        </span>
                        <span className="text-xs font-space font-bold text-[#6d28d9] bg-[#ede4ff] border border-[#d9c8f3] px-2.5 py-0.5 rounded-full shrink-0">
                          {formData.participationType === "team"
                            ? `${teamMemberCount} ${teamMemberCount === 1 ? "Hacker" : "Hackers"}`
                            : "Single"}
                        </span>
                      </div>
                      {formData.participationType === "team" && namedTeammates.length > 0 && (
                        <div className="flex flex-col gap-1.5 pt-1">
                          {namedTeammates.map((t, idx) => (
                            <div key={idx} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-[#d9c8f3] text-xs flex-wrap">
                              <span className="font-semibold text-[#281b3c] break-words">{t.name}</span>
                              <span className="text-[#625875] break-all">{t.email}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Pitch Summary Box */}
                    <div className="bg-[#faf7ff] border border-[#d9c8f3] rounded-xl p-3.5">
                      <div className="flex items-center justify-between mb-1.5 gap-2 flex-wrap">
                        <span className="text-xs font-space font-bold uppercase tracking-wider text-[#6d28d9] bg-[#ede4ff] border border-[#d9c8f3] px-2.5 py-1 rounded-full">
                          Track: {formData.domain || "Selected Track"}
                        </span>
                        <button
                          type="button"
                          onClick={() => goToStep(3)}
                          className="min-h-[44px] px-2 text-xs font-space font-bold text-[#6d28d9] hover:underline bg-transparent border-none cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                      <h4 className="text-sm font-syne font-bold text-[#281b3c] mt-1 break-words">
                        {formData.ideaTitle || "Project Title"}
                      </h4>
                      <p className="text-sm text-[#625875] mt-1 line-clamp-2 leading-relaxed break-words">
                        {formData.problemStatement || "Problem statement summary"}
                      </p>
                      {selectedTechTokens.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2.5">
                          {selectedTechTokens.map((tech, i) => (
                            <span key={i} className="px-2.5 py-1 rounded bg-white border border-[#d9c8f3] text-xs font-space font-semibold text-[#281b3c]">
                              {tech}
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
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="font-space font-bold uppercase text-xs text-[#625875]">Date &amp; Format</span>
                        <div className="font-syne font-bold text-sm text-[#281b3c] mt-0.5">03.12.26 • Two parts (5 min)</div>
                      </div>
                      <div className="text-right">
                        <span className="font-space font-bold uppercase text-xs text-[#625875]">Venue</span>
                        <div className="font-syne font-bold text-sm text-[#6d28d9] mt-0.5">E-113, ITER SOA</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Terms and Consent Checkboxes */}
                <div className="flex flex-col gap-2.5">
                  <label className="min-h-[44px] flex items-start gap-3 p-3.5 rounded-xl bg-white border border-[#d9c8f3] shadow-sm cursor-pointer select-none">
                    <input
                      id="agreeTerms"
                      type="checkbox"
                      name="agreeTerms"
                      checked={formData.agreeTerms}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.agreeTerms)}
                      className="mt-0.5 w-5 h-5 text-[#6d28d9] rounded border-[#d9c8f3] focus:ring-[#6d28d9] shrink-0"
                    />
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-[#281b3c] leading-snug">
                        Confirm team integrity &amp; code originality <span className="text-[#6d28d9]">*</span>
                      </span>
                      <span className="text-xs text-[#625875] mt-0.5 leading-snug">
                        I declare all provided affiliations, student identities, and project details are authentic under Ideathon bylaws.
                      </span>
                    </div>
                  </label>
                  {errors.agreeTerms && <p className="text-xs text-[#ba1a1a]">{errors.agreeTerms}</p>}

                  <label className="min-h-[44px] flex items-start gap-3 p-3.5 rounded-xl bg-white border border-[#d9c8f3] shadow-sm cursor-pointer select-none">
                    <input
                      id="receiveUpdates"
                      type="checkbox"
                      name="receiveUpdates"
                      checked={formData.receiveUpdates}
                      onChange={handleChange}
                      className="mt-0.5 w-5 h-5 text-[#6d28d9] rounded border-[#d9c8f3] focus:ring-[#6d28d9] shrink-0"
                    />
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-[#281b3c] leading-snug">
                        Receive announcements &amp; mentorship alerts (Optional)
                      </span>
                      <span className="text-xs text-[#625875] mt-0.5 leading-snug">
                        Receive sprint briefs, Discord invites, and schedule announcements directly to your inbox.
                      </span>
                    </div>
                  </label>
                </div>

                {/* Submit Action */}
                <div className="flex items-center justify-between pt-2 gap-3">
                  <button type="button" onClick={goToPrevStep} className="stitch-btn-secondary w-1/3">
                    <ArrowLeft className="w-[17px] h-[17px]" strokeWidth={1.75} />
                    <span>Back</span>
                  </button>
                  <AnimatedButton
                    disabled={isSubmitting}
                    onClick={handleSubmit}
                    className="w-2/3"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-[17px] h-[17px] animate-spin" strokeWidth={1.75} />
                        <span>Locking Pass...</span>
                      </>
                    ) : (
                      <>
                        <span>Lock In Registration</span>
                        <ShieldCheck className="w-[17px] h-[17px]" strokeWidth={1.75} />
                      </>
                    )}
                  </AnimatedButton>
                </div>
              </div>
            )}

            {/* CONFIRMED PASS DIALOG (ON SUCCESS) */}
            {submissionSuccess && (
              <div className="stitch-card p-6 flex flex-col items-center text-center shadow-card anim-tab-panel">
                <div className="anim-success-pop w-14 h-14 rounded-full bg-[#ede4ff] border border-[#d9c8f3] flex items-center justify-center text-[#6d28d9] mb-3 shadow-md">
                  <CheckCircle2 className="w-8 h-8" strokeWidth={1.75} />
                </div>
                <span className="text-xs font-space font-bold text-[#6d28d9] uppercase tracking-widest">
                  REGISTRATION CONFIRMED
                </span>
                <h3 className="text-xl font-syne font-bold text-[#281b3c] mt-1">
                  Pass Locked In!
                </h3>
                <p className="text-sm text-[#625875] mt-1.5 max-w-md leading-relaxed">
                  Official credentials issued for{" "}
                  <strong className="text-[#281b3c]">
                    {formData.participationType === "team" ? formData.teamName : formData.fullName}
                  </strong>
                  . A confirmation packet has been logged.
                </p>

                {/* Pass Badge Identifier */}
                <div className="w-full max-w-md my-4 p-4 rounded-2xl bg-[#faf7ff] border border-[#d9c8f3] flex flex-col items-center shadow-inner">
                  <span className="text-xs font-space font-bold uppercase tracking-wider text-[#625875]">
                    Applicant Pass ID
                  </span>
                  <span className="text-lg font-space font-extrabold text-[#6d28d9] tracking-wider mt-0.5">
                    {referenceId}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 w-full max-w-md mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmissionSuccess(false);
                      switchTab("overview");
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

            <div className="h-4 shrink-0" aria-hidden="true" />
            </motion.div>
          )}

          {/* VIEW 3: TRACKS EXPLORER */}
          {activeTab === "tracks" && (
            <motion.div
              key="tab-tracks"
              {...tabTransitionProps}
              className="flex flex-col gap-4"
            >
            <div className="mb-1">
              <span className="font-space text-[#6d28d9] uppercase tracking-widest font-bold text-xs">
                Problem Domains
              </span>
              <h2 className="font-syne text-xl sm:text-2xl text-[#281b3c] font-bold tracking-tight">
                Challenge Tracks
              </h2>
              <p className="text-sm text-[#625875] mt-1">
                Pick a track that aligns with your ambition or propose an open interdisciplinary challenge.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {TRACK_CARDS.map((tr, idx) => (
                <GlowBorderCard
                  key={tr.id}
                  data-reveal
                  style={{ "--stagger-index": idx }}
                  className="reveal-card min-w-0"
                  contentClassName="p-4 flex flex-col justify-between gap-3 min-w-0"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#ede4ff] border border-[#d9c8f3] text-[#6d28d9] flex items-center justify-center shrink-0">
                      {tr.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-syne font-bold text-sm text-[#281b3c] break-words">{tr.title}</h3>
                      <p className="text-sm text-[#625875] mt-1 leading-snug line-clamp-2 break-words">{tr.desc}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleChooseTrackFromTab(tr.title)}
                    className="min-h-[44px] text-xs font-space font-bold text-[#6d28d9] inline-flex items-center gap-1.5 hover:underline bg-transparent border-none cursor-pointer self-start px-0"
                  >
                    <span>Choose this track in registration</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  </button>
                </GlowBorderCard>
              ))}
            </div>

            <div className="h-4 shrink-0" aria-hidden="true" />
            </motion.div>
          )}

          {/* VIEW 4: SCHEDULE / TIMELINE */}
          {activeTab === "schedule" && (
            <motion.div
              key="tab-schedule"
              {...tabTransitionProps}
              className="flex flex-col gap-4"
            >
            <div className="mb-1">
              <span className="font-space text-[#6d28d9] uppercase tracking-widest font-bold text-xs">
                Run of Show • 03.12.26
              </span>
              <h2 className="font-syne text-xl sm:text-2xl text-[#281b3c] font-bold tracking-tight">
                Event Schedule &amp; Format
              </h2>
              <p className="text-sm text-[#625875] mt-1">
                Date &amp; Venue: <strong className="text-[#281b3c]">03.12.26 (E-113)</strong> • Two parts, by class timing • <strong className="text-[#281b3c]">5 minutes per team</strong>
              </p>
            </div>

            {/* Format & Rules Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="stitch-card p-3.5">
                <span className="font-space text-xs font-bold uppercase tracking-wider text-[#625875]">Format</span>
                <div className="font-syne font-bold text-sm text-[#281b3c] mt-0.5">Two parts, by class timing</div>
              </div>
              <div className="stitch-card p-3.5">
                <span className="font-space text-xs font-bold uppercase tracking-wider text-[#625875]">Presentation Time</span>
                <div className="font-syne font-bold text-sm text-[#6d28d9] mt-0.5">5 minutes per team</div>
              </div>
            </div>

            <div
              data-reveal
              style={{ "--stagger-index": 0 }}
              className="reveal-card stitch-card p-5 space-y-4"
            >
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
                <div key={idx} className="flex items-start gap-3 pb-3.5 border-b border-[#d9c8f3]/50 last:border-none last:pb-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#6d28d9] mt-1.5 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-xs font-space font-bold text-[#6d28d9] uppercase tracking-wider">
                      {item.time}
                    </span>
                    <h3 className="font-syne font-bold text-sm text-[#281b3c] mt-0.5 break-words">{item.title}</h3>
                    <p className="text-sm text-[#625875] mt-0.5 leading-snug break-words">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-white/85 border border-[#d9c8f3] flex items-start gap-2.5 shadow-sm">
              <Info className="w-[18px] h-[18px] text-[#6d28d9] shrink-0 mt-0.5" strokeWidth={1.75} />
              <p className="text-xs sm:text-sm text-[#625875] leading-relaxed">
                Classes run in two sessions (<strong className="text-[#281b3c]">8:00 AM–1:00 PM</strong> and <strong className="text-[#281b3c]">1:50–6:50 PM</strong>). Attend the part outside your class hours so you don&apos;t miss classes.
              </p>
            </div>

            <div className="h-4 shrink-0" aria-hidden="true" />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FIXED 4-TAB GLASS DOCK NAVIGATION */}
      <GlassDock items={DOCK_TABS} activeId={activeTab} onSelect={switchTab} />
    </div>
  );
}
