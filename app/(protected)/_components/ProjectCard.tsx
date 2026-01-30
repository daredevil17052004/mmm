import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Info, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Project {
  id: string;
  name: string;
  updatedAt: string;
}

interface ProjectCardProps {
  project: Project;
  onInfo: (project: Project) => void;
  onDelete: (project: Project) => void;
}

export function ProjectCard({ project, onInfo, onDelete }: ProjectCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="
        group relative cursor-pointer overflow-hidden
        rounded-xl bg-[#121212]
        border border-[#1F1F1F]
        hover:border-[#2A2A2A]
        transition-colors
      "
    >
      {/* Thumbnail */}
      <div className="aspect-square flex items-center justify-center bg-gradient-to-br from-[#1A1A1A] to-[#121212]">
        <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-black/20 border border-[#1F1F1F]">
          <span className="text-2xl font-semibold text-white">
            {project.name.charAt(0)}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="truncate text-sm font-medium text-white">
          {project.name}
        </h3>
        <p className="mt-0.5 text-xs text-[#A1A1AA]">
          {project.updatedAt}
        </p>
      </div>

      {/* Actions */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div
            className="
              absolute top-2 right-2
              opacity-0
              group-hover:opacity-100
              data-[state=open]:opacity-100
              transition-opacity
            "
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => e.stopPropagation()}
              className="
                h-8 w-8 rounded-lg
                bg-[#121212]/90
                border border-[#1F1F1F]
                text-white/80
                backdrop-blur-sm
                hover:bg-[#1A1A1A]
                focus-visible:ring-0
                cursor-pointer
              "
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          className="
            w-40 rounded-lg
            bg-[#121212]
            border border-[#1F1F1F]
            overflow-hidden
          "
        >
          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation();
              onInfo(project);
            }}
            className="
              cursor-pointer
              text-[#D4D4D8]
              hover:bg-[#1A1A1A]
              focus:bg-[#1A1A1A]
            "
          >
            <Info className="mr-2 h-4 w-4" />
            View Info
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation();
              onDelete(project);
            }}
            className="
              cursor-pointer
              text-[#EF4444]
              hover:bg-[#EF4444]/10
              focus:bg-[#EF4444]/10
            "
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </motion.div>
  );
}
