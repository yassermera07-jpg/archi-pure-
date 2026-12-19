"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import ProjectChat from "../dashboard/ProjectChat";

type Language = "fr" | "en" | "ar";

type Project = {
  id: string;
  project_name: string | null;
  full_name?: string;
  email?: string;
  project_details: {
    projectType?: string;
  } | null;
};

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function GlobalProjectChat() {
  const pathname = usePathname();

  const [projects, setProjects] = useState<Project[]>([]);
  const [language, setLanguage] = useState<Language>("fr");
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedLanguage = localStorage.getItem("archviz-language");

    if (
      savedLanguage === "fr" ||
      savedLanguage === "en" ||
      savedLanguage === "ar"
    ) {
      setLanguage(savedLanguage);
    }
  }, [pathname]);

  useEffect(() => {
    let active = true;

    async function loadChat() {
      setLoading(true);

      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!active) return;

        if (!session) {
          setAuthenticated(false);
          setProjects([]);
          setLoading(false);
          return;
        }

        setAuthenticated(true);

        const { data: adminRecord } = await supabase
          .from("admin_users")
          .select("user_id")
          .eq("user_id", session.user.id)
          .maybeSingle();

        if (!active) return;

        if (adminRecord) {
          const response = await fetch("/api/admin", {
            method: "GET",
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
            cache: "no-store",
          });

          const result = await response.json();

          if (!active) return;

          setProjects(
            response.ok ? result.projects || [] : []
          );
        } else {
          const { data, error } = await supabase
            .from("project_submissions")
            .select(
              "id, project_name, full_name, email, project_details"
            )
            .eq("user_id", session.user.id)
            .order("created_at", { ascending: false });

          if (!active) return;

          if (error) {
            console.error("Global chat loading error:", error);
            setProjects([]);
          } else {
            setProjects(
              (data || []).map((project) => ({
                ...project,
                project_details: project.project_details ?? null,
              })) as Project[]
            );
          }
        }
      } catch (error) {
        console.error("Global chat error:", error);

        if (active) {
          setProjects([]);
          setAuthenticated(false);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadChat();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      setTimeout(() => {
        if (active) loadChat();
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [pathname]);

  if (
    loading ||
    !authenticated ||
    projects.length === 0 ||
    pathname === "/dashboard" ||
    pathname === "/admin"
  ) {
    return null;
  }

  return (
    <ProjectChat
      projects={projects}
      language={language}
    />
  );
}