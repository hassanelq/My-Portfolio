import { ViewTransition } from "react";

// Next.js remounts a template on every navigation (unlike a layout), so this boundary
// gets an exit and an enter each time the route changes. The animations are the
// `page-exit` and `page-enter` view-transition classes in app/motion.css.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
