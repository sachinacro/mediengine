import { toast } from "react-toastify";

export const useConfirmToast = () => {
  const confirm = (message, onConfirm, options = {}) => {
    toast.info(
      ({ closeToast }) => (
        <div>
          <p style={{ marginBottom: "10px" }}>{message}</p>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "8px",
            }}
          >
            <button
              onClick={() => {
                onConfirm();
                closeToast();
              }}
              style={{
                background: "#dc3545",
                color: "#fff",
                border: "none",
                padding: "6px 12px",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Yes
            </button>

            <button
              onClick={closeToast}
              style={{
                background: "#6c757d",
                color: "#fff",
                border: "none",
                padding: "6px 12px",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              No
            </button>
          </div>
        </div>
      ),
      {
        autoClose: false,
        closeOnClick: false,
        draggable: false,
        ...options,
      }
    );
  };

  return { confirm };
};
