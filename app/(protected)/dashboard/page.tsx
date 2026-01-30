"use client"

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, FolderOpen } from "lucide-react";
import { ProjectCard } from "../_components/ProjectCard";
import { BrandGenerateInput } from "../_components/BrandGenerateInput";
import { HeaderQuestion } from "../_components/HeaderQuestion";
import { DeleteConfirmDialog } from "../_components/DeleteConfirmDialog";
import { ProjectInfoDialog } from "../_components/ProjectInfoDialog";
import { toast } from "sonner";
import { useOnboarding } from "@/_providers/onboarding-provider";

interface Project {
  id: string;
  name: string;
  updatedAt: string;
}

// Mock data
const generateMockProjects = (): Project[] =>
  Array.from({ length: 37 }).map((_, i) => ({
    id: `project-${i + 1}`,
    name: `Design ${i + 1}`,
    updatedAt: i === 0 ? "Just now" : i < 5 ? `${i} hours ago` : "2 days ago",
  }));

const PAGE_SIZE = 12;

export default function DashboardPage() {
  const { brand } = useOnboarding();
  const brandName = brand?.brand_name || "Your Brand";

  const [projects, setProjects] = useState<Project[]>(generateMockProjects);
  const [page, setPage] = useState(1);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [infoDialogOpen, setInfoDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const [generating, setGenerating] = useState(false);

  const totalPages = Math.ceil(projects.length / PAGE_SIZE);

  const paginatedProjects = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return projects.slice(start, start + PAGE_SIZE);
  }, [page, projects]);

  const handleInfo = (project: Project) => {
    setSelectedProject(project);
    setInfoDialogOpen(true);
  };

  const handleDeleteClick = (project: Project) => {
    setSelectedProject(project);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (selectedProject) {
      setProjects((prev) => prev.filter((p) => p.id !== selectedProject.id));
      toast.success(`"${selectedProject.name}" has been deleted`);
      setDeleteDialogOpen(false);
      setSelectedProject(null);

      // Adjust page if current page becomes empty
      const newTotal = Math.ceil((projects.length - 1) / PAGE_SIZE);
      if (page > newTotal && newTotal > 0) {
        setPage(newTotal);
      }
    }
  };

  const handlePromptSubmit = async (prompt: string, images: File[]) => {
    try {
      setGenerating(true);
  
      // TEMP: simulate API call
      console.log("Prompt:", prompt);
      console.log("Images:", images);
  
      await new Promise((res) => setTimeout(res, 1200));
  
      toast.success("Your design is being generated ✨");
  
      // 🔜 FUTURE (real flow)
      // 1. Create project (status: draft)
      // 2. Upload images to S3
      // 3. Call AI generate endpoint
      // 4. Create project_version
      // 5. Redirect to editor
  
    } catch (err) {
      toast.error("Failed to generate design");
    } finally {
      setGenerating(false);
    }
  };
  

  return (
    <div className="w-full min-h-screen p-6 md:p-10 lg:p-14">

      {/* Hero Section with Prompt Input */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="mb-16 pt-8 md:pt-12"
      >
        <HeaderQuestion />
        <div className="mt-8">
          <BrandGenerateInput onSubmit={handlePromptSubmit} loading={generating} />
        </div>
      </motion.section>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-10"
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 p-2 rounded-lg bg-[#6366F1]/10">
            <FolderOpen className="h-12 w-12 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">
              {brandName} Projects
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Your brand designs, drafts, and experiments •{" "}
              <span className="text-[#D4D4D8]">{projects.length} projects</span>
            </p>
          </div>
        </div>
      </motion.div>


      {/* Projects Grid */}
      <motion.div
        layout
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5"
      >
        <AnimatePresence>
          {paginatedProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onInfo={handleInfo}
              onDelete={handleDeleteClick}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Empty State */}
      {projects.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="p-4 rounded-2xl bg-[#121212] border border-[#1F1F1F] mb-4">
            <FolderOpen className="h-10 w-10 text-[#71717A]" />
          </div>
          <h3 className="text-lg font-medium text-white mb-1">
            No projects yet
          </h3>
          <p className="text-sm text-[#A1A1AA]">
            Create your first project to get started
          </p>
        </motion.div>

      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-center gap-3 mt-12"
        >
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="bg-[#121212] border border-[#1F1F1F] text-[#D4D4D8] hover:bg-[#1A1A1A] hover:border-[#2A2A2A] hover:text-[#FFFFFF] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => {
                const distance = Math.abs(p - page);
                return distance === 0 || distance === 1 || p === 1 || p === totalPages;
              })
              .map((p, idx, arr) => {
                const showEllipsis = idx > 0 && p - arr[idx - 1] > 1;
                return (
                  <React.Fragment key={p}>
                    {showEllipsis && (
                      <span className="text-[#A1A1AA] text-sm px-1">...</span>
                    )}
                    <Button
                      variant={page === p ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setPage(p)}
                      className={
                        page === p
                          ? "bg-white text-black min-w-[36px]"
                          : "text-[#A1A1AA] hover:text-white hover:bg-white/10 min-w-[36px] cursor-pointer"
                      }
                    >
                      {p}
                    </Button>
                  </React.Fragment>
                );
              })}
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="bg-[#121212] border border-[#1F1F1F] text-[#D4D4D8] hover:bg-[#1A1A1A] hover:border-[#2A2A2A] hover:text-[#FFFFFF] disabled:opacity-40 cursor-pointer"
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </motion.div>
      )}

      {/* Dialogs */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        projectName={selectedProject?.name || ""}
        onConfirm={handleDeleteConfirm}
      />

      <ProjectInfoDialog
        open={infoDialogOpen}
        onOpenChange={setInfoDialogOpen}
        project={selectedProject}
      />
    </div>
  );
}
