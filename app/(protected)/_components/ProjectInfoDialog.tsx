import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Project {
  id: string;
  name: string;
  updatedAt: string;
}

interface ProjectInfoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project | null;
}

export const ProjectInfoDialog: React.FC<ProjectInfoDialogProps> = ({
  open,
  onOpenChange,
  project,
}) => {
  if (!project) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="
    bg-[#121212]
    border
    border-[#1F1F1F]
    sm:max-w-md
    rounded-3xl
    [&_button]:cursor-pointer
    [&_button]:focus:outline-none
    [&_button]:focus:ring-0"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-white">{project.name}</DialogTitle>
          <DialogDescription className="text-[#A1A1AA]">
            Project details and information
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-white">Project ID</p>
            <p className="text-sm text-[#D4D4D8] font-mono bg-[#1A1A1A] px-3 py-2 rounded-md border border-[#1F1F1F]">
              {project.id}
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-white">Last Updated</p>
            <p className="text-sm text-[#A1A1AA]">
              {project.updatedAt}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
