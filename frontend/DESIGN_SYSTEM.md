# LearnHub design system

LearnHub uses a small, custom UI system for shared colors, type, spacing, controls, feedback, and icons. The tokens live in `src/index.css`; shared React components live in `src/components/ui/`. Feature components can extend these styles with a local class when a page needs a specific layout.

To change the site-wide appearance, edit the `--ds-*` variables and font-face declarations in `src/index.css`. Page CSS files consume those variables and should not define another copy of the palette or font setup.

## Foundations

### Color palette

| Token | Value | Use |
| --- | --- | --- |
| `brand-950` | `#102342` | Dark brand surfaces and strong text |
| `brand-800` | `#1c3964` | Secondary dark surfaces |
| `brand-700` | `#184ab6` | Hover and emphasis |
| `brand-600` | `#225bd6` | Primary actions and focus |
| `brand-100` | `#e4efff` | Selected and informational surfaces |
| `neutral-950` | `#182538` | Main text |
| `neutral-700` | `#52637b` | Supporting text |
| `neutral-200` | `#dbe2ed` | Borders and separators |
| `neutral-100` | `#edf1f7` | Quiet surfaces |
| `neutral-50` | `#f4f6fa` | Page canvas |
| `success-700` | `#15803d` | Success states |
| `warning-700` | `#a16207` | Warning states |
| `danger-700` | `#b91c1c` | Destructive actions and errors |

Student and teacher learning screens use a coordinated indigo accent set (`--ds-color-learning-*`). Both the indigo set and the blue brand set are in `index.css`, so each can be adjusted there.

Tailwind classes such as `text-admin-navy` remain available as compatibility aliases for existing screens. New shared UI should use the `brand-*` and `neutral-*` tokens or the `ds-*` component classes.

### Typography

- Body: locally bundled Inter, with system sans-serif fallbacks.
- Display headings: locally bundled Space Grotesk, with Inter and system fallbacks.
- Use `font-sans` for body content and `font-display` for prominent headings or the brand wordmark.

### Spacing and shape

Shared CSS variables define spacing steps (`--ds-space-1` through `--ds-space-8`), control/card radii, a card shadow, and fast interaction timing. Controls use a 10px radius; cards use a 16px radius.

## Shared components

The reusable library includes more than ten components:

| Component | Purpose |
| --- | --- |
| `Button` | Primary, secondary, danger, and quiet actions |
| `Card` | Surface container with compact or comfortable padding |
| `TextField` | Labeled text input with hint and error support |
| `SelectField` | Labeled select with hint and error support |
| `Badge` | Neutral, info, success, warning, and danger status |
| `Icon` | Accessible 24 × 24 inline SVG frame for custom paths |
| `Modal` | Keyboard-aware dialog surface with focus restoration |
| `Toast` | Shared success and error feedback |
| `BrandLink` | LearnHub wordmark link |
| `GoogleMark` | Google sign-in mark |
| `AvatarPicker` | Reusable avatar selection control |
| `AuthOptions` | Shared sign-in and registration options |
| `StatusBadge` | Role and account status built on `Badge` |
| `Presence` | Online/offline status |
| `Pagination` | Previous/next pagination controls |
| `ConfirmationDialog` | Admin and teacher confirmation dialogs built on `Modal` and `Button` |
| `StatusPage` | Shared access-denied and not-found layout |
| `AdminSidebar` / `TeacherSidebar` | Consistent section navigation for staff workspaces |

## Examples

```jsx
import { Badge, Button, Card, SelectField, TextField } from './components/ui'

<Card padding="comfortable">
  <TextField label="Course title" name="title" required hint="Keep the title short." />
  <SelectField label="Level" name="level" defaultValue="beginner">
    <option value="beginner">Beginner</option>
    <option value="intermediate">Intermediate</option>
  </SelectField>
  <Badge tone="info">Draft</Badge>
  <Button type="submit">Save course</Button>
</Card>
```

`TextField` and `SelectField` connect their labels and optional hint/error text to the control. `Button`, `Card`, and `Badge` accept `className` for layout adjustments while keeping their shared visual treatment.
