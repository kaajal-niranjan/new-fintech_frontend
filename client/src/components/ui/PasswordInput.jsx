import { useState } from "react";
import Icon from "../Icon.jsx";

/**
 * Password input with an eye button to show/hide what is being typed.
 * Accepts the same props as a normal <input> and keeps the value/onChange flow.
 */
export default function PasswordInput({ className = "", ...rest }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-field">
      <input
        {...rest}
        className={`input password-input${className ? ` ${className}` : ""}`}
        type={visible ? "text" : "password"}
      />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        title={visible ? "Hide password" : "Show password"}
      >
        <Icon name={visible ? "eyeOff" : "eye"} size={18} />
      </button>
    </div>
  );
}
