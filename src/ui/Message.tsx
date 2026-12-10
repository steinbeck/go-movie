import type { ComponentChildren } from 'preact';

export function Message({ title, text, action }: { title: string; text: string; action?: ComponentChildren }) {
  return (
    <div class="error-box" role="alert">
      <h1>{title}</h1>
      <p>{text}</p>
      {action}
    </div>
  );
}
