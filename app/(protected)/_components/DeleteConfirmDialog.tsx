import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface DeleteConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectName: string;
  onConfirm: () => void;
}

export const DeleteConfirmDialog: React.FC<DeleteConfirmDialogProps> = ({
  open,
  onOpenChange,
  projectName,
  onConfirm,
}) => {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-[#121212] border border-[#1F1F1F] rounded-3xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-white">
            Delete Project
          </AlertDialogTitle>
          <AlertDialogDescription className="text-[#A1A1AA]">
            Are you sure you want to delete{" "}
            <span className="font-medium text-white">&quot;{projectName}&quot;</span>?
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
  <AlertDialogCancel
    className="
      bg-zinc-900
      border
      border-zinc-800
      text-zinc-300
      hover:bg-zinc-800
      hover:text-white
      cursor-pointer
    "
  >
    Cancel
  </AlertDialogCancel>

  <AlertDialogAction
    onClick={onConfirm}
    className="
      bg-red-600
      text-white
      hover:bg-red-500
      focus:ring-2
      focus:ring-red-500/40
      cursor-pointer
    "
  >
    Delete
  </AlertDialogAction>
</AlertDialogFooter>

      </AlertDialogContent>
    </AlertDialog>
  );
};
