// Contact form styled like ai-prompt-input/v1-styled-composer.
import submitForm from "./submit-form";
import "./ContactForm.css";

const ArrowUpIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);

export default function App() {
  return (
    <form
      className="App contact-form"
      // Ignore the onSubmit prop, it's used by GFE to
      // intercept the form submit event to check your solution.
      onSubmit={submitForm}
      action="https://questions.greatfrontend.com/api/questions/contact-form"
      method="post"
    >
      <h1 className="form-title">Contact us</h1>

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
          rows={4}
          placeholder="How can we help?"
        ></textarea>
      </div>
      <div className="form-actions">
        <button className="send-btn">
          Send
          <ArrowUpIcon />
        </button>
      </div>
    </form>
  );
}
