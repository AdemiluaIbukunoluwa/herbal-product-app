import { useEffect } from "react";

const PopUp = ({
  message,
  onClose,            // cancel / dismiss
  onConfirm,          // button handler
  confirmText = "Delete",
  cancelText = "Cancel",
  confirmClass,
}) => {
  useEffect(() => {
    const handleKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-sm border border-black bg-white p-6 text-center text-black shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="mb-6 text-base">{message}</p>
        <div className="flex justify-center gap-3">
          <button
            className="border border-black bg-white px-6 py-2 text-black transition hover:bg-black hover:text-white"
            onClick={onClose}
          >
            {cancelText}
          </button>
          <button
            className={
              confirmClass ||
              "border border-black bg-black px-6 py-2 text-white transition hover:bg-white hover:text-black"
            }
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PopUp;