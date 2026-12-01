# DESIGN.md — Olfact UI/UX Design System & Screen Specs

**Project:** Olfact (v1.0)  
**Platform:** Mobile-First (`390x844` baseline viewport, responsive scaling)  
**Aesthetic Direction:** Clean, minimal, tactile personal utility inspired by Apple iOS ergonomics and Anthropic's warm editorial restraint.

---

## 1. Visual Philosophy & Guardrails
* **Subjective & Calm:** The interface is a quiet personal journal, not a crowded perfume encyclopedia or e-commerce storefront.
* **Zero Bloat:** No social feeds, community star averages, shopping links, or AI recommendation widgets.
* **Low-Friction Capture:** Shop testing must feel effortless while standing in a store. Optional fields must never feel mandatory.
* **Honest Null States:** Untouched sliders or ratings must always display as **`Unrated`**—never default to `0` or `50%`.

---

## 2. Color System

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-primary` | `#FAF8F8` | Main app canvas (warm off-white to prevent pink eye-fatigue) |
| `--bg-surface` | `#FFFFFF` | Cards, input containers, bottom sheets |
| `--accent-primary` | `#70020F` | Deep oxblood — primary CTAs (`New Test`, `Save`), active slider tracks/thumbs |
| `--accent-soft` | `#FFDEE2` | Soft blush — selected tag chips, active mode pill tint, subtle highlights |
| `--text-primary` | `#1A1214` | Deep espresso-charcoal — headings, fragrance names, body copy |
| `--text-secondary` | `#6E6264` | Muted warm taupe — timestamps, optional hints, metadata |
| `--border-subtle` | `#E8DCDD` | 1px hairline card dividers and input borders |
| `--state-unrated` | `#EFECEB` | Neutral badge fill for untouched `"Unrated"` sliders and ratings |
| `--state-danger` | `#B91C1C` | Destructive confirmation actions (`Discard test`, `Delete`) |

---

## 3. Typography & Spacing
* **Primary UI Font:** `Inter` / `SF Pro Text` (clean sans-serif for controls, tags, sliders, and metadata).
* **Editorial Display Font (Optional):** `Newsreader` / `New York` for fragrance titles and empty-state headers.
* **Type Scale:**
  * Page Title: `24px` / SemiBold (`-0.02em` tracking)
  * Section Header: `16px` / SemiBold
  * Body / Review Text: `15px` / Regular (`1.5` line-height)
  * Chip / Metadata / `Unrated` Label: `12px–13px` / Medium
* **Spacing & Radii:**
  * Screen horizontal padding: `16px`
  * Card internal padding: `16px`
  * Vertical gap between sections: `20px`
  * Card radius: `16px` | Input radius: `12px` | Tag pills: `999px` (full pill)
  * Minimum touch target height: `44px` across all buttons, chips, and sliders.

---

## 4. Core Components
1. **Mode Segmented Control:** Two-option toggle (`Shop Testing` | `Home Testing`) at the top of the test flow.
2. **Tag Pill:**
   * Default: `#FFFFFF` background, `1px solid #E8DCDD`, `#1A1214` text.
   * Selected: `#FFDEE2` background, `1px solid #70020F`, `#70020F` text.
   * Action Pill (`+ Custom tag`): Dashed `#E8DCDD` border, opens inline input.
3. **Perception Slider (with `Unrated` state):**
   * Track height `4px`, thumb `22px` (`#70020F` when active).
   * Displays an `Unrated` pill on the right until touched; includes a subtle reset/clear tap to return to `Unrated`.
4. **Repeat-Test Banner / Prompt:**
   * Appears inline or as a compact sheet when a typed fragrance name matches an existing entry: *"You already tested this — want to go again?"* → links the new record as `Test 2`, `Test 3`, etc.
5. **Cancel Confirmation Sheet:**
   * Bottom sheet with two explicit actions: **Save as draft** (primary/neutral) and **Discard test** (destructive).

---

## 5. Screen Inventory (MVP)
1. **Home:** Prominent `Start New Test` CTA (`#70020F`), resumable `Drafts` banner (shown only when drafts exist), chronological `Recent Tests` list, and quick access to `Categories`, `Compare`, and `Export/Backup`.
2. **Test Evaluation (Shop & Home):** Fragrance Name (marked `Required`), optional Brand/Concentration/Photo, Tag groups + `+ Custom tag`, Sliders (`Unrated` default), Personal Rating (`Unrated` default), Personal Review, optional `+ Add Checkpoint` list (Home mode only), and sticky bottom bar (`Cancel` | `Save Test`).
3. **History & Fragrance Detail:** Chronological test feed; tapping a fragrance opens its dedicated page (photo, metadata, assigned category pills, and stacked independent test cards).
4. **Scent Categories:** Create/rename/delete collections and toggle multi-category membership per fragrance.
5. **Compare (Up to 3 Items):** Side-by-side matrix comparing 2 or 3 selected tests or fragrances across tags, sliders, ratings (`Unrated` shown cleanly), and reviews.
6. **Export & Backup:** Single-screen actions for `Export PDF`, `Export CSV`, and `Full JSON Backup / Restore`.