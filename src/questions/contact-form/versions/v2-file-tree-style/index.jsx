// Contact form styled like roadsidecoder-file-explorer/v2-checkbox-tree.
import submitForm from "./submit-form";
import "./ContactForm.css";

const SendIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M10 14 21 3M21 3l-6.5 18a.55.55 0 0 1-1 0L10 14l-7-3.5a.55.55 0 0 1 0-1L21 3" />
  </svg>
);

const MailIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

export default function App() {
  return (
    <div className="page">
      <form
        className="form-column"
        // Ignore the onSubmit prop, it's used by GFE to
        // intercept the form submit event to check your solution.
        onSubmit={submitForm}
        action="https://questions.greatfrontend.com/api/questions/contact-form"
        method="post"
      >
        <section className="panel">
          {/* bordered header box, like the tree's "3 selected" bar */}
          <div className="panel-header">
            <span className="panel-header__title">
              <MailIcon />
              Contact us
            </span>
            <span className="panel-header__hint">All fields optional</span>
          </div>

          <div className="field">
            <label htmlFor="name-input">Name</label>
            <input
              id="name-input"
              name="name"
              type="text"
              placeholder="Your name"
            />
          </div>
          <div className="field">
            <label htmlFor="email-input">Email</label>
            <input
              id="email-input"
              name="email"
              type="email"
              placeholder="you@example.com"
            />
          </div>
          <div className="field">
            <label htmlFor="message-input">Message</label>
            <textarea
              id="message-input"
              name="message"
              rows={5}
              placeholder="How can we help?"
            ></textarea>
          </div>
        </section>

        {/* black full-width button under the panel, like "Send 3 Items" */}
        <div>
          <button className="send-btn">
            <SendIcon />
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
