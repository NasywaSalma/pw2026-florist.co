"use client";
import { useState } from "react";
import { isEmail } from "@/lib/validation";
import Icon from "@/components/Icon";
import { toast } from "@/lib/toast";
const TOPICS = [
  "General Studio Question",
  "Custom Event Florals",
  "Corporate Gifting",
  "Active Delivery / Order Change",
];
const EMPTY = { name: "", email: "", topic: TOPICS[0], message: "" };
export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.name.trim()) found.name = true;
    if (!isEmail(form.email)) found.email = true;
    if (!form.message.trim()) found.message = true;
    setErrors(found);
    if (Object.keys(found).length) return;
    setSending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      setForm((current) => ({ ...current, message: "" }));
      toast("Message sent — our florists will reply within two studio hours.");
    } catch (error) {
      toast(error.message || "Unable to send your message.");
    } finally {
      setSending(false);
    }
  };
  return (
    <form className="card card-pad" noValidate onSubmit={handleSubmit}>
      <h2 className="card-title">Send a Studio Note</h2>
      <fieldset disabled={sending} className="form-grid">
        <div className="field">
          <label htmlFor="cName">Full Name</label>
          <input
            id="cName"
            maxLength={100}
            aria-invalid={!!errors.name}
            className={`input ${errors.name ? "invalid" : ""}`}
            placeholder="Clara Vance"
            value={form.name}
            onChange={set("name")}
          />
        </div>
        <div className="field">
          <label htmlFor="cEmail">Email Address</label>
          <div className="input-icon">
            <Icon name="mail" />
            <input
              id="cEmail"
              maxLength={254}
              aria-invalid={!!errors.email}
              type="email"
              className={`input ${errors.email ? "invalid" : ""}`}
              placeholder="clara@studio.com"
              value={form.email}
              onChange={set("email")}
            />
          </div>
        </div>
        <div className="field full">
          <label htmlFor="cTopic">Inquiry Topic</label>
          <select
            id="cTopic"
            className="select"
            value={form.topic}
            onChange={set("topic")}
          >
            {TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="field full">
          <label htmlFor="cMsg">Message</label>
          <textarea
            id="cMsg"
            aria-invalid={!!errors.message}
            maxLength={2000}
            className={`textarea ${errors.message ? "invalid" : ""}`}
            placeholder="Tell us about your occasion, preferred stems, or order number..."
            value={form.message}
            onChange={set("message")}
          />
        </div>
      </fieldset>
      {Object.keys(errors).length > 0 && (
        <p role="alert" className="error-text mt-3">
          Please fill in your name, a valid email and a message.
        </p>
      )}
      <button
        className="btn btn-primary mt-[22px]"
        type="submit"
        disabled={sending}
      >
        {sending ? "Sending..." : "Send Studio Message"}
      </button>
    </form>
  );
}
