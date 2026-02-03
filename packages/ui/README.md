# @repo/ui

Shared UI component library for the monorepo, powered by shadcn/ui.

## Setup

This package contains all shared UI components, styles, and utilities that can be used across all apps in the monorepo.

### Installation in Apps

The package is already configured in the workspace. To use it in an app:

1. **Import styles in your app's main CSS:**

```css
@import "@repo/ui/styles.css";
```

2. **Import components:**

```tsx
import { Button } from "@repo/ui";
// or
import { Button } from "@repo/ui/components/ui/button";
```

3. **Import utilities:**

```tsx
import { cn } from "@repo/ui";
```

## Adding New Components

To add new shadcn components to the shared library:

```bash
cd packages/ui
bunx --bun shadcn@latest add <component-name>
```

After adding a component, export it in `src/index.ts`:

```typescript
export { ComponentName } from "./components/ui/component-name";
export type { ComponentNameProps } from "./components/ui/component-name";
```

## Available Components

- **Button** - Versatile button component with multiple variants and sizes

## Configuration

- **Style:** base-lyra
- **Base Color:** zinc
- **Font:** Geist Variable
- **Icon Library:** lucide-react
- **CSS Variables:** enabled

## Development

```bash
# Format code
bun format:fix

# Lint code
bun lint:fix

# Check formatting and linting
bun check
```

## Architecture

This package uses:

- **shadcn/ui** for component primitives
- **@base-ui/react** for accessible base components
- **Tailwind CSS 4** for styling
- **class-variance-authority** for variant management
- **tailwind-merge + clsx** for className utilities
