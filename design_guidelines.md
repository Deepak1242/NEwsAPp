# NewsHub - Design Guidelines

## Brand Identity

**Purpose**: A professional news aggregation app that delivers trusted, global news with seamless offline reading capabilities.

**Aesthetic Direction**: **Editorial/Magazine** - Clean typographic hierarchy, sophisticated layout, and curated presentation. Think of a digital newsstand that respects content while making it effortlessly accessible.

**Memorable Element**: Bold category color accents paired with a clean, spacious reading experience. Each news category has a signature color that creates visual rhythm throughout the app.

**Personality**: Professional yet approachable, trustworthy, internationally-minded.

## Navigation Architecture

**Root Navigation**: Tab Bar (4 tabs) with floating action button for Search

### Tab Structure:
1. **Headlines** - Latest breaking news (default)
2. **Categories** - Filtered news by topic
3. **Bookmarks** - Saved articles for later
4. **Profile** - Settings and preferences

**Floating Action Button**: Search (positioned over the tab bar, elevated)

### Screen List:
- Headlines Screen
- Article Detail Screen (modal)
- Categories Screen
- Category News Screen (stack navigation)
- Bookmarks Screen
- Search Screen (modal)
- Profile/Settings Screen
- About Screen (stack navigation from Profile)

## Screen-by-Screen Specifications

### Headlines Screen (Tab 1)
- **Header**: Transparent, large title "Headlines", right button: filter icon (sorting options)
- **Layout**: Scrollable feed with pull-to-refresh
- **Content**: Vertical list of article cards. First article is a featured card (large image), remaining articles are compact cards
- **Safe Area**: Top: headerHeight + Spacing.xl, Bottom: tabBarHeight + Spacing.xl
- **Empty State**: "empty-news.png" illustration when API fails or no internet

### Article Detail Screen (Modal)
- **Header**: Non-transparent, title: source name, left: close button, right: share & bookmark icons
- **Layout**: Scrollable content
- **Content**: Hero image, headline, metadata (source, date, author), article body, "Read full article" button (opens WebView or browser)
- **Safe Area**: Top: Spacing.xl, Bottom: insets.bottom + Spacing.xl

### Categories Screen (Tab 2)
- **Header**: Transparent, large title "Categories"
- **Layout**: Scrollable grid (2 columns)
- **Content**: Category cards with icons and color-coded backgrounds (Business, Technology, Sports, Entertainment, Health, Science, General)
- **Safe Area**: Top: headerHeight + Spacing.xl, Bottom: tabBarHeight + Spacing.xl

### Category News Screen (Stack)
- **Header**: Non-transparent, title: category name, left: back button, right: filter icon
- **Layout**: Scrollable feed with pull-to-refresh
- **Content**: Vertical list of article cards (same as Headlines but with category color accent)
- **Safe Area**: Top: Spacing.xl, Bottom: insets.bottom + Spacing.xl

### Bookmarks Screen (Tab 3)
- **Header**: Transparent, large title "Bookmarks", right: sort button
- **Layout**: Scrollable list
- **Content**: Saved articles in compact card format, swipe-to-delete
- **Empty State**: "empty-bookmarks.png" illustration
- **Safe Area**: Top: headerHeight + Spacing.xl, Bottom: tabBarHeight + Spacing.xl

### Search Screen (Modal with FAB trigger)
- **Header**: Custom search bar as header with cancel button
- **Layout**: Scrollable results list
- **Content**: Search suggestions, recent searches (if empty), search results (compact article cards)
- **Safe Area**: Top: insets.top + Spacing.xl, Bottom: insets.bottom + Spacing.xl

### Profile Screen (Tab 4)
- **Header**: Transparent, large title "Profile"
- **Layout**: Scrollable form
- **Content**: Avatar (preset generated), display name, theme toggle (light/dark), language selection, notification preferences, About link, app version
- **Safe Area**: Top: headerHeight + Spacing.xl, Bottom: tabBarHeight + Spacing.xl

## Color Palette

**Primary**: #1A73E8 (Professional Blue - main brand color)
**Background (Light)**: #FFFFFF
**Background (Dark)**: #121212
**Surface (Light)**: #F8F9FA
**Surface (Dark)**: #1E1E1E
**Text Primary (Light)**: #202124
**Text Primary (Dark)**: #E8EAED
**Text Secondary (Light)**: #5F6368
**Text Secondary (Dark)**: #9AA0A6

**Category Colors** (for visual rhythm):
- Business: #0F9D58 (Green)
- Technology: #7C4DFF (Purple)
- Sports: #F57C00 (Orange)
- Entertainment: #E91E63 (Pink)
- Health: #00BCD4 (Cyan)
- Science: #5E35B1 (Deep Purple)
- General: #757575 (Grey)

**Semantic**:
- Success: #34A853
- Warning: #FBBC04
- Error: #EA4335

## Typography

**Font**: System default (San Francisco for iOS, Roboto for Android) for maximum readability

**Type Scale**:
- Hero: 34pt, Bold (article headlines in detail view)
- Title: 28pt, Bold (screen titles)
- Headline: 20pt, Semibold (featured article headline)
- Subhead: 17pt, Semibold (card headlines)
- Body: 15pt, Regular (article body, descriptions)
- Caption: 13pt, Regular (metadata, timestamps)
- Label: 11pt, Medium (category tags, button labels)

## Visual Design

- **Icons**: Use system icons (SF Symbols for iOS, Material Icons for Android)
- **Card Shadows**: Subtle elevation
  - Featured cards: shadowOffset {width: 0, height: 4}, shadowOpacity: 0.08, shadowRadius: 8
  - Standard cards: shadowOffset {width: 0, height: 2}, shadowOpacity: 0.06, shadowRadius: 4
- **FAB Shadow**: shadowOffset {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2
- **Interactions**: All touchable elements have 0.6 opacity feedback on press
- **Corner Radius**: 12pt for cards, 24pt for FAB

## Assets to Generate

1. **icon.png** - App icon featuring a stylized newspaper/news symbol in Primary Blue
2. **splash-icon.png** - Same as app icon for launch screen
3. **empty-news.png** - Illustration of a newspaper with dotted outline (used on Headlines when no content)
4. **empty-bookmarks.png** - Illustration of an empty bookmark folder (used on Bookmarks when empty)
5. **empty-search.png** - Illustration of a magnifying glass (used on Search before query)
6. **avatar-default.png** - Professional circular avatar with user silhouette for Profile

All illustrations should use Primary Blue with light grey accents, simple line-art style, ~200x200pt size.