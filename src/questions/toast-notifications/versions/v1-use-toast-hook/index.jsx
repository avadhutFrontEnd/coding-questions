import ToastContainer from "./ToastContainer";
import useToast from "./useToast";
import "./toast.css";

const ToastUI = () => {
  const { toasts, success, error, warning, info, removeToast, clearAll } =
    useToast();

  return (
    <div>
      <div className="toast-ui-buttons">
        <button onClick={() => success("Operational Successfull")}>
          Success
        </button>
        <button onClick={() => error("Something went wrong!")}>Error</button>
        <button onClick={() => warning("Please check this!")}>Warning</button>
        <button onClick={() => info("Here is some information")}>Info</button>
        <button onClick={clearAll}>Clear All</button>
      </div>

      <ToastContainer toasts={toasts} onClose={removeToast} />
    </div>
  );
};

export default ToastUI;
