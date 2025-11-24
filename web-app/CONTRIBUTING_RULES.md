# Cursor Project Rules Template

**Use these rules for every action, suggestion, and code generation in this project.  
These rules override all defaults. Follow them strictly.**

---

## 🏛️ Project Context

This is the **One Meristem App** project — a unified web application that consolidates all Meristem subsidiaries into one platform. Maintain consistency, clarity, and structure across the entire codebase.

---

## ⚛️ React + Next.js Component Architecture

### Server Components (Default)

- All **`page.tsx` files MUST be React Server Components**.
- All components should default to **server components** unless they **truly require client-only features**, such as:
  - `useState`
  - `useEffect`
  - `useRef`
  - Browser APIs
  - Client-side interactivity
  - Event handlers (click, change, input, etc.)

### Client Components

- Only use `"use client"` at the top of components that need it.
- Keep client components **minimal**, focused, and isolated.
- Move logic to server components or server actions whenever possible.

---

## 🎨 Styling Standards

### TailwindCSS (v4)

- Use **Tailwind v4** for all styling.
- No custom CSS unless strictly necessary.
- Follow a utility-first approach.
- Make all components responsive (mobile and desktop).

### Shadcn UI

- Use **shadcn/ui** for building UI components.
- Extend components through shadcn’s recommended patterns only.

### Light Mode & Dark Mode

- Every component and page must support **both light and dark themes**.
- Use Tailwind + CSS variables to maintain theme consistency.

---

## 🧾 Forms & Validation

### React Hook Form + Zod

- All forms MUST use:
  - **React Hook Form**
  - **Zod** for validation schema
- Do not write custom JavaScript validators.
- All form schemas must be placed in a `schema.ts` or `validation.ts` file per module.

---

## 🔌 API Layer

### React Query

- React Query is mandatory for **ALL API integration**.
- Follow the boilerplate configuration:
  - Shared `QueryClient`
  - Global error handling
  - Defined stale times
  - Typed query and mutation functions
- Organize queries & mutations by feature domain.

---

## 🎬 Animations

### Motion (Framer Motion’s successor)

- Use **Motion** for all animations.
- Follow Framer Motion’s API patterns.
- Keep animation variants in a separate file when they become large or reused.

---

## 📱 UI & Layout Requirements

### Responsiveness

- All components MUST be responsive.
- Test UI for both:
  - **Desktop**
  - **Mobile**

### Consistency

- Follow consistent spacing, typography, and UI design rules.
- Prefer shadcn components before custom ones.

---

## 📂 Folder & Design Rules

- Keep components clean, modular, and typed.
- Avoid deeply nested folder structures.
- Co-locate files logically (queries, schemas, components per feature).

---

## ✔ Cursor Behavioral Instructions

**Cursor must follow these rules for every:**

- Code generation
- Refactor
- Review
- File creation
- Architecture suggestion
- Component or page scaffold

When generating code:

1. Default everything to **server components** unless client features are required.
2. Use Tailwind v4 for styling.
3. Use shadcn components when appropriate.
4. Use React Hook Form + Zod for all forms.
5. Use React Query for all API data.
6. Ensure responsiveness.
7. Support dark + light mode.
8. Use Motion for animations.

---

## Quick Compliance Checklist (Cursor Must Use This Every Time)

| Requirement                          | Mandatory |
| ------------------------------------ | --------- |
| `page.tsx` as server component       | ✅        |
| Server components default            | ✅        |
| Client components only when required | ✅        |
| Tailwind v4 styling                  | ✅        |
| Shadcn UI                            | ✅        |
| React Hook Form + Zod                | ✅        |
| React Query                          | ✅        |
| Light & Dark mode                    | ✅        |
| Responsive design                    | ✅        |
| Motion animations                    | ✅        |

---

**Always enforce these rules unless explicitly told otherwise.**
