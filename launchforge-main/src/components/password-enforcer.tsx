"use client";

import { useEffect, useState } from "react";
import styles from "./password-enforcer.module.css";

export function PasswordEnforcer() {
  const [length, setLength] = useState<number | null>(null);

  useEffect(() => {
    function enforce() {
      const inputs = document.querySelectorAll<HTMLInputElement>(
        'input[type="password"], input[name="password"]'
      );

      inputs.forEach((input) => {
        if (!input.dataset.enforced) {
          input.dataset.enforced = "true";
          // Match Clerk requirement: at least 15 characters, allow up to 72 characters
          input.setAttribute("minlength", "15");
          input.setAttribute("maxlength", "72");

          const updateLength = () => {
            setLength(input.value.length);
          };

          input.addEventListener("input", updateLength);
          input.addEventListener("paste", () => {
            setTimeout(updateLength, 10);
          });
          input.addEventListener("focus", updateLength);
        }
      });
    }

    enforce();
    const observer = new MutationObserver(enforce);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, []);

  return (
    <div className={styles.enforcerWrapper}>
      <div className={styles.enforcerHeader}>
        <span className={styles.enforcerIcon}>🔒</span>
        <span className={styles.enforcerTitle}>
          Password Policy: <strong>15 or more characters required</strong>
        </span>
      </div>
      {length !== null && length > 0 && (
        <div className={styles.statusPill}>
          {length < 15 ? (
            <span className={styles.tooShort}>
              ⚠️ Requires 15 or more characters ({length}/15)
            </span>
          ) : (
            <span className={styles.validLength}>
              ✓ Valid password length ({length} characters)
            </span>
          )}
        </div>
      )}
    </div>
  );
}
