"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  title: string;
  description?: string;
}

export function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
}: DeleteConfirmModalProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (password !== "delete") {
      setError("Incorrect password. Please try again.");
      return;
    }

    setError("");
    setIsDeleting(true);
    try {
      await onConfirm();
      setPassword("");
      // onClose is typically handled by the parent after confirming success
    } catch (err) {
      console.error("Deletion failed:", err);
      setError("An error occurred while deleting. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  // Handle dialog closed by clicking outside or X button
  function handleOpenChange(open: boolean) {
    if (!open) {
      setPassword("");
      setError("");
      onClose();
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md bg-white border border-neutral-200">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-black flex items-center gap-2">
            <Trash2 size={18} className="text-red-700" />
            {title}
          </DialogTitle>
          <DialogDescription className="text-sm text-neutral-500 mt-1">
            {description || "This action cannot be undone. Please enter the password to confirm."}
            <span className="block mt-2 font-medium text-red-800">
              Note: Please contact an Executive for approval before deleting.
            </span>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleConfirm} className="space-y-4 pt-2">
          <div>
            <label className="block text-sm font-medium text-neutral-600 mb-1.5">
              Confirm Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className={`w-full px-4 py-2.5 rounded-lg border bg-white focus:outline-none focus:ring-2 transition text-black ${
                error 
                  ? "border-red-500 focus:ring-red-500" 
                  : "border-neutral-300 focus:ring-red-900 focus:border-red-900"
              }`}
            />
            {error && (
              <p className="text-red-600 text-xs mt-1.5 font-medium">{error}</p>
            )}
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={() => handleOpenChange(false)}
              className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-sm font-medium rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isDeleting || !password}
              className="flex items-center gap-2 px-5 py-2 bg-red-700 hover:bg-red-800 disabled:opacity-70 text-white text-sm font-medium rounded-lg transition"
            >
              {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
              Confirm Delete
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
