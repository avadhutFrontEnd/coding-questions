import { useEffect, useRef, useState } from "react";
import {
  ArrowUpIcon,
  BoltIcon,
  ChevronDownIcon,
  CloseIcon,
  CubeIcon,
  FileIcon,
  MediaIcon,
  MicIcon,
  PlusIcon,
} from "./icons";
import "./PromptInput.css";

const ATTACH_OPTIONS = [
  { id: "media", label: "Add photos or videos", Icon: MediaIcon },
  { id: "3d", label: "Add 3D objects", Icon: CubeIcon },
  { id: "files", label: "Add files (docs, PDF...)", Icon: FileIcon },
];

const MODELS = ["Brainwave 2.5", "Brainwave 2.0", "Brainwave Lite"];

// Page backgrounds; the CSS maps each id to a style via body[data-bg="..."].
const BACKGROUNDS = [
  { id: "gradient", label: "Gradient" },
  { id: "gray", label: "Gray" },
];

const INSPIRATIONS = [
  "Design a 3D medieval sword with a jeweled hilt",
  "A low-poly floating island with a waterfall",
  "A cozy wooden cabin in a snowy pine forest",
  "A retro sci-fi robot made of brushed metal",
];

// What the fake speech recogniser "hears" while the mic is on.
const DICTATION =
  "Design a 3D medieval sword with a jeweled hilt and a long silver blade".split(
    " ",
  );
const INTERIM_WORDS = 2; // words still being recognised (shown blurred)
const WORD_INTERVAL_MS = 380;

// Close a popover when clicking outside of it or pressing Escape.
function useDismiss(ref, open, onClose) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [ref, open, onClose]);
}

const joinText = (...parts) => parts.filter(Boolean).join(" ");

export default function App() {
  const [text, setText] = useState("");
  const [model, setModel] = useState(MODELS[0]);
  const [background, setBackground] = useState(BACKGROUNDS[0].id);

  // The background lives on <body>, so tag it with the chosen option.
  useEffect(() => {
    document.body.dataset.bg = background;
    return () => {
      delete document.body.dataset.bg;
    };
  }, [background]);
  const [openMenu, setOpenMenu] = useState(null); // "attach" | "model" | null

  // Voice input: `heard` = how many DICTATION words have been spoken so far.
  const [isRecording, setIsRecording] = useState(false);
  const [heard, setHeard] = useState(0);
  // `text` is left untouched while recording, so it still holds what was typed before.

  const attachRef = useRef(null);
  const modelRef = useRef(null);
  const textareaRef = useRef(null);

  const closeMenu = () => setOpenMenu(null);
  useDismiss(attachRef, openMenu === "attach", closeMenu);
  useDismiss(modelRef, openMenu === "model", closeMenu);

  // Words before the last INTERIM_WORDS are final; the last ones are still "being recognised".
  const finalCount = Math.max(0, heard - INTERIM_WORDS);
  const finalWords = DICTATION.slice(0, finalCount).join(" ");
  const interimWords = DICTATION.slice(finalCount, heard).join(" ");
  const liveText = joinText(text.trim(), finalWords);

  const canSend = isRecording
    ? joinText(liveText, interimWords) !== ""
    : text.trim() !== "";

  // Simulate speech arriving word by word while recording.
  useEffect(() => {
    if (!isRecording) return;
    const id = setInterval(() => {
      setHeard((n) => Math.min(n + 1, DICTATION.length));
    }, WORD_INTERVAL_MS);
    return () => clearInterval(id);
  }, [isRecording]);

  // Auto-grow the textarea with its content.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [text, isRecording]);

  const startRecording = () => {
    setHeard(0);
    setIsRecording(true);
  };

  // X: throw away what was dictated and go back to the text from before.
  const cancelRecording = () => {
    setIsRecording(false);
    requestAnimationFrame(() => textareaRef.current?.focus());
  };

  const submit = () => {
    if (!canSend) return;
    const prompt = isRecording ? joinText(liveText, interimWords) : text.trim();
    // A real app would send `prompt` + `model` to the API here.
    console.log("send", { prompt, model });
    setIsRecording(false);
    setText("");
  };

  const toggle = (name) => setOpenMenu((cur) => (cur === name ? null : name));

  return (
    <>
      <div className="bg-switch" role="radiogroup" aria-label="Background">
        {BACKGROUNDS.map((bg) => (
          <button
            key={bg.id}
            type="button"
            role="radio"
            aria-checked={background === bg.id}
            className={`bg-switch__option${background === bg.id ? " is-selected" : ""}`}
            onClick={() => setBackground(bg.id)}
          >
            <span
              className={`bg-switch__swatch bg-switch__swatch--${bg.id}`}
              aria-hidden="true"
            />
            {bg.label}
          </button>
        ))}
      </div>

      <form
        className={`App composer${isRecording ? " is-recording" : ""}`}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="composer__field">
          {isRecording ? (
            // Live transcript: final words, orange caret, then the blurred words still being recognised.
            <div className="composer__input composer__live" aria-live="polite">
              {liveText}
              {liveText && " "}
              <span className="composer__caret" aria-hidden="true" />
              <span className="composer__interim">{interimWords}</span>
            </div>
          ) : (
            <textarea
              ref={textareaRef}
              className="composer__input"
              aria-label="Prompt"
              placeholder="Describe your 3D object or scene..."
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                // Enter sends, Shift+Enter inserts a new line.
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
            />
          )}
          {isRecording && (
            <span
              className="composer__status"
              role="status"
              aria-label="Listening"
            />
          )}
        </div>

        <div className="composer__toolbar">
          <div className="composer__group">
            <div className="popover-anchor" ref={attachRef}>
              <button
                type="button"
                className={`icon-btn${openMenu === "attach" ? " is-active" : ""}`}
                aria-label="Add attachment"
                aria-haspopup="menu"
                aria-expanded={openMenu === "attach"}
                disabled={isRecording}
                onClick={() => toggle("attach")}
              >
                <PlusIcon size={22} />
              </button>
              {openMenu === "attach" && (
                <ul className="menu menu--up" role="menu">
                  {ATTACH_OPTIONS.map((opt) => (
                    <li key={opt.id} role="none">
                      <button
                        type="button"
                        role="menuitem"
                        className="menu__item"
                        onClick={closeMenu}
                      >
                        <opt.Icon className="menu__icon" />
                        {opt.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="button"
              className="pill-btn"
              disabled={isRecording}
              onClick={() => {
                const next =
                  INSPIRATIONS[Math.floor(Math.random() * INSPIRATIONS.length)];
                setText(next);
                textareaRef.current?.focus();
              }}
            >
              <BoltIcon className="pill-btn__bolt" />
              Inspiration
              <ChevronDownIcon size={16} className="muted-icon" />
            </button>
          </div>

          <div className="composer__group">
            <div className="popover-anchor" ref={modelRef}>
              <button
                type="button"
                className="ghost-btn"
                aria-haspopup="menu"
                aria-expanded={openMenu === "model"}
                disabled={isRecording}
                onClick={() => toggle("model")}
              >
                {model}
                <ChevronDownIcon size={16} className="muted-icon" />
              </button>
              {openMenu === "model" && (
                <ul className="menu menu--down menu--right" role="menu">
                  {MODELS.map((m) => (
                    <li key={m} role="none">
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={m === model}
                        className={`menu__item${m === model ? " is-selected" : ""}`}
                        onClick={() => {
                          setModel(m);
                          closeMenu();
                        }}
                      >
                        {m}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {isRecording ? (
              <button
                type="button"
                className="plain-btn"
                aria-label="Cancel voice input"
                onClick={cancelRecording}
              >
                <CloseIcon size={22} />
              </button>
            ) : (
              <button
                type="button"
                className="plain-btn"
                aria-label="Voice input"
                onClick={startRecording}
              >
                <MicIcon size={22} />
              </button>
            )}

            <button
              type="submit"
              className="send-btn"
              aria-label="Send"
              disabled={!canSend}
            >
              <ArrowUpIcon size={22} />
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
