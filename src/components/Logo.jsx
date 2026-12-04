/** Brand lockup: black geometric N on a white rounded square, lowercase wordmark. */
export default function Logo() {
  return (
    <>
      <svg className="logo__mark" viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" focusable="false">
        <rect width="32" height="32" rx="8" fill="#fff" />
        <path d="M8.5 24V8h4.2l7 9.8V8h3.8v16h-4.2l-7-9.8V24Z" fill="#08080c" />
      </svg>
      <span className="logo__word">nexora</span>
    </>
  );
}
