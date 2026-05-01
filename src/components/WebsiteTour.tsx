"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import type { EventData, Props, Step } from "react-joyride";
import { STATUS } from "react-joyride";

const Joyride = dynamic<Props>(
  () => import("react-joyride").then((mod) => mod.Joyride),
  { ssr: false }
);

const baseSteps: Step[] = [
  {
    target: "body",
    placement: "center",
    title: "Welcome to the Internship Portal",
    content:
      "This quick tour shows how students discover internships, apply, track applications, and use the built-in assistant.",
  },
  {
    target: "[data-tour='navbar']",
    title: "Global navigation",
    content:
      "Use this bar to return home, switch themes, open your dashboard, or sign in and out.",
  },
  {
    target: "[data-tour='theme-toggle']",
    title: "Theme control",
    content: "Switch between light and dark mode whenever you prefer.",
  },
];

const homeSteps: Step[] = [
  {
    target: "[data-tour='home-hero']",
    title: "Start with discovery",
    content:
      "The homepage introduces the portal and gives students a direct path to browse open opportunities.",
  },
  {
    target: "[data-tour='home-stats']",
    title: "Portal snapshot",
    content:
      "These numbers give a quick overview of active roles, companies, placements, and success metrics.",
  },
  {
    target: "[data-tour='opportunities']",
    title: "Latest opportunities",
    content:
      "Browse currently available internships and open any listing to review the role in detail.",
  },
  {
    target: "[data-tour='internship-card']",
    title: "Internship cards",
    content:
      "Each card summarizes the company, title, location, and description, with a link to the full application page.",
  },
];

const dashboardSteps: Step[] = [
  {
    target: "[data-tour='student-dashboard-header']",
    title: "Student dashboard",
    content:
      "Students can review every internship they have applied for from this dashboard.",
  },
  {
    target: "[data-tour='browse-more']",
    title: "Keep exploring",
    content:
      "This shortcut takes students back to the listings when they are ready to apply for more roles.",
  },
  {
    target: "[data-tour='applications-panel']",
    title: "Application tracking",
    content:
      "Application rows show the role, company, submission date, and the latest review status.",
  },
];

const adminSteps: Step[] = [
  {
    target: "[data-tour='admin-dashboard-title']",
    title: "Admin overview",
    content:
      "Admins manage internship postings and review applications from this workspace.",
  },
  {
    target: "[data-tour='manage-internships']",
    title: "Manage internships",
    content:
      "Create new internship posts, review existing roles, and activate or deactivate listings.",
  },
  {
    target: "[data-tour='post-internship']",
    title: "Post a role",
    content:
      "Use this button to open the internship form and publish a new opportunity for students.",
  },
  {
    target: "[data-tour='review-applications']",
    title: "Review applications",
    content:
      "Admins can inspect applicants, open resumes, and approve or reject pending submissions.",
  },
];

const internshipSteps: Step[] = [
  {
    target: "[data-tour='internship-details']",
    title: "Role details",
    content:
      "This page gives the full company, location, description, and requirements for the selected internship.",
  },
  {
    target: "[data-tour='requirements']",
    title: "Requirements",
    content:
      "Students can review the expected skills or qualifications before applying.",
  },
  {
    target: "[data-tour='apply-form']",
    title: "Apply online",
    content:
      "Students submit a resume link and optional notes here. Unauthenticated visitors are prompted to log in.",
  },
];

const assistantStep: Step = {
  target: "[data-tour='ai-assistant']",
  title: "AI assistant",
  content:
    "Open the assistant for help with internship discovery, applications, and portal questions.",
};

const getRouteSteps = (pathname: string): Step[] => {
  if (pathname === "/dashboard") return dashboardSteps;
  if (pathname === "/admin") return adminSteps;
  if (pathname.startsWith("/internships/")) return internshipSteps;
  return homeSteps;
};

export default function WebsiteTour() {
  const pathname = usePathname();
  const [run, setRun] = useState(false);
  const [steps, setSteps] = useState<Step[]>([]);

  const routeSteps = useMemo(() => {
    return [...baseSteps, ...getRouteSteps(pathname), assistantStep];
  }, [pathname]);

  const startTour = useCallback(() => {
    const visibleSteps = routeSteps.filter((step) => {
      if (typeof step.target !== "string" || step.target === "body") return true;
      return Boolean(document.querySelector(step.target));
    });

    setSteps(visibleSteps);
    setRun(true);
  }, [routeSteps]);

  useEffect(() => {
    const handleStart = () => startTour();
    window.addEventListener("portal-tour:start", handleStart);

    return () => window.removeEventListener("portal-tour:start", handleStart);
  }, [startTour]);

  useEffect(() => {
    const storageKey = `portal-tour-seen:${pathname}`;
    const stopTimer = window.setTimeout(() => setRun(false), 0);

    const startTimer = window.setTimeout(() => {
      if (!window.localStorage.getItem(storageKey)) {
        startTour();
        window.localStorage.setItem(storageKey, "true");
      }
    }, 900);

    return () => {
      window.clearTimeout(stopTimer);
      window.clearTimeout(startTimer);
    };
  }, [pathname, startTour]);

  const handleEvent = (data: EventData) => {
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(data.status)) {
      setRun(false);
    }
  };

  return (
    <Joyride
      continuous
      onEvent={handleEvent}
      options={{
        buttons: ["back", "skip", "primary"],
        closeButtonAction: "skip",
        overlayClickAction: false,
        showProgress: true,
      }}
      run={run}
      scrollToFirstStep
      steps={steps}
      styles={{
        options: {
          arrowColor: "#ffffff",
          backgroundColor: "#ffffff",
          overlayColor: "rgba(15, 23, 42, 0.58)",
          primaryColor: "#4f46e5",
          textColor: "#1f2937",
          zIndex: 10000,
        },
        tooltip: {
          borderRadius: 12,
          fontSize: 14,
        },
        tooltipTitle: {
          fontSize: 18,
          fontWeight: 700,
        },
      }}
    />
  );
}
