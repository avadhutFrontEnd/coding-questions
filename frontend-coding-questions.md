# Frontend Coding Interview Questions (2024-2025)

## Overview

This document contains 25 practical React coding challenges based on current interview trends. Each question is designed to test your understanding of React hooks, component patterns, and real-world problem-solving skills.

**Interview Format:**
- Duration: 45-60 minutes
- Problems per round: 2-4 questions
- Focus: Clean code, error handling, and performance optimization

---

## Question 1: Todo List App
**Difficulty:** Beginner  
**Likelihood:** 90%  
**Estimated Time:** 15-20 minutes

### Requirements
Build a simple todo application with the following features:

1. **Add Tasks**: Users can add new tasks via an input field and submit button
2. **Display Tasks**: Show all tasks in a list format
3. **Toggle Completion**: Click on a task to mark it as completed/uncompleted (visual indicator required)
4. **Delete Tasks**: Each task should have a delete button to remove it from the list
5. **Empty State**: Show a message when there are no tasks

### Technical Requirements
- Use functional components with React hooks
- Use `useState` for managing the task list
- Each task should have: `id`, `text`, and `completed` properties
- Implement proper event handling for all interactions

### Expected Behavior
- Adding a task should clear the input field
- Completed tasks should be visually distinct (e.g., strikethrough, different color)
- Deleting a task should immediately remove it from the list
- The list should update reactively to all state changes

### Bonus Points
- Add localStorage persistence (tasks persist on page refresh)
- Add a "Clear Completed" button
- Add task count display (e.g., "3 tasks remaining")

---

## Question 2: Counter with Persistence
**Difficulty:** Beginner  
**Likelihood:** 85%  
**Estimated Time:** 15-20 minutes

### Requirements
Create a counter component that:

1. **Increment/Decrement**: Buttons to increase or decrease the counter value
2. **Display Value**: Show the current counter value prominently
3. **LocalStorage Persistence**: 
   - Save the counter value to localStorage whenever it changes
   - Load the saved value when the component mounts
   - If no saved value exists, start at 0
4. **Reset Button**: Optionally add a reset button to set counter back to 0

### Technical Requirements
- Use `useState` for the counter value
- Use `useEffect` to:
  - Load the initial value from localStorage on mount
  - Save the value to localStorage whenever it changes
- Handle edge cases (invalid localStorage data, storage quota exceeded)

### Expected Behavior
- Counter value persists across page refreshes
- Changes are saved immediately after increment/decrement
- Component should handle localStorage errors gracefully

### Bonus Points
- Add a "Reset" button that clears localStorage
- Add keyboard shortcuts (Arrow Up/Down to increment/decrement)
- Display a notification when value is saved

---

## Question 3: Dynamic Form Validation
**Difficulty:** Beginner  
**Likelihood:** 80%  
**Estimated Time:** 20-25 minutes

### Requirements
Build a login form with real-time validation:

1. **Email Field**:
   - Must be a valid email format
   - Show error message if invalid
   - Validate on blur and while typing (after first error)

2. **Password Field**:
   - Minimum 8 characters
   - Must contain at least one uppercase letter
   - Must contain at least one number
   - Show specific error messages for each validation rule

3. **Submit Button**:
   - Disabled when form is invalid
   - Show loading state on submit (simulate API call)
   - Display success message on successful submission

### Technical Requirements
- Use `useState` for form state (email, password, errors, touched fields)
- Implement controlled components for all inputs
- Real-time validation with appropriate error messages
- Prevent form submission if validation fails

### Expected Behavior
- Errors appear below each input field
- Form validates on blur (when user leaves the field)
- After first error, validation happens in real-time
- Submit button is disabled until all validations pass
- On submit, show loading state for 1-2 seconds, then success message

### Validation Rules
**Email:**
- Must match email regex pattern: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`

**Password:**
- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one number (0-9)

### Bonus Points
- Add password strength indicator (weak/medium/strong)
- Add "Show Password" toggle
- Add form reset functionality

---

## Question 4: API Fetcher Component
**Difficulty:** Beginner  
**Likelihood:** 75%  
**Estimated Time:** 20-25 minutes

### Requirements
Create a component that fetches and displays user data from an API:

1. **Fetch Data**: Load user list from `https://jsonplaceholder.typicode.com/users`
2. **Loading State**: Show a loading spinner or message while fetching
3. **Display Data**: Render user information in a clean list format
4. **Error Handling**: Display error message if fetch fails
5. **Retry Mechanism**: Add a "Retry" button to refetch on error

### Technical Requirements
- Use `useState` for: `users`, `loading`, `error`
- Use `useEffect` to fetch data on component mount
- Handle loading, success, and error states appropriately
- Use `fetch` API or Axios for HTTP requests

### Expected Behavior
- Component shows loading state immediately on mount
- After successful fetch, display list of users with:
  - Name
  - Email
  - Phone
  - Website
- If fetch fails, show error message with retry button
- Clicking retry should refetch the data

### Data Structure
Each user object contains:
```javascript
{
  id: number,
  name: string,
  email: string,
  phone: string,
  website: string,
  // ... other fields
}
```

### Bonus Points
- Add search/filter functionality
- Add pagination (if using a different endpoint)
- Add user detail modal on click
- Implement request cancellation on unmount

---

## Question 5: Searchable Product List
**Difficulty:** Intermediate  
**Likelihood:** 70%  
**Estimated Time:** 25-30 minutes

### Requirements
Build a product list with real-time search functionality:

1. **Product List**: Display a list of products (can be hardcoded or from API)
2. **Search Input**: Filter products by name in real-time as user types
3. **Performance**: Use `useMemo` to optimize filtered results
4. **Empty State**: Show message when no products match search
5. **Case Insensitive**: Search should work regardless of case

### Technical Requirements
- Use `useState` for search term and product list
- Use `useMemo` to compute filtered products (only recalculate when search term or products change)
- Implement debouncing (optional but recommended)
- Display product name, price, and image/icon

### Sample Product Data
```javascript
const products = [
  { id: 1, name: "Laptop", price: 999.99, category: "Electronics" },
  { id: 2, name: "Headphones", price: 149.99, category: "Electronics" },
  { id: 3, name: "Coffee Maker", price: 79.99, category: "Appliances" },
  // ... more products
];
```

### Expected Behavior
- Typing in search input immediately filters the product list
- Filtering is case-insensitive
- If no products match, show "No products found" message
- Filtered list updates reactively without lag

### Bonus Points
- Add category filter dropdown
- Add price range filter
- Add sorting options (price low-high, high-low, name A-Z)
- Highlight matching text in search results

---

## Question 6: Accordion Menu
**Difficulty:** Intermediate  
**Likelihood:** 65%  
**Estimated Time:** 20-25 minutes

### Requirements
Create an FAQ accordion component:

1. **Multiple Sections**: Display 5-7 FAQ items
2. **Expand/Collapse**: Clicking a section header toggles its content
3. **Single Open**: Only one section can be open at a time (closing others)
4. **Smooth Animation**: Add CSS transitions for expand/collapse
5. **Visual Indicators**: Show + or - icon, or arrow to indicate state

### Technical Requirements
- Use `useState` to track the currently active/open section index
- Use conditional rendering to show/hide content
- Implement smooth CSS transitions
- Handle keyboard navigation (optional)

### Expected Behavior
- Clicking a closed section opens it and closes any previously open section
- Clicking an open section closes it
- Content expands/collapses smoothly
- Visual indicator changes based on open/closed state

### Sample FAQ Data
```javascript
const faqs = [
  { id: 1, question: "What is React?", answer: "React is a JavaScript library..." },
  { id: 2, question: "How do hooks work?", answer: "Hooks are functions that..." },
  // ... more FAQs
];
```

### Bonus Points
- Allow multiple sections to be open simultaneously (toggle behavior)
- Add keyboard navigation (Arrow keys, Enter, Escape)
- Add search functionality to filter FAQs
- Persist open state in localStorage

---

## Question 7: Image Carousel
**Difficulty:** Intermediate  
**Likelihood:** 60%  
**Estimated Time:** 25-30 minutes

### Requirements
Build an image carousel/slider component:

1. **Display Images**: Show 5 images in a carousel format
2. **Navigation**: Previous/Next buttons to navigate
3. **Indicator Dots**: Show dots below images indicating current slide
4. **Auto-Advance**: Automatically move to next image every 3 seconds
5. **Pause on Hover**: Pause auto-advance when user hovers over carousel
6. **Loop**: After last image, loop back to first (and vice versa)

### Technical Requirements
- Use `useState` for current image index
- Use `useEffect` with `setInterval` for auto-advance
- Clean up interval on unmount and when paused
- Handle edge cases (first/last image navigation)

### Expected Behavior
- Clicking "Next" moves to next image (loops to first after last)
- Clicking "Previous" moves to previous image (loops to last after first)
- Clicking a dot jumps directly to that image
- Auto-advance pauses on hover and resumes on mouse leave
- Smooth transitions between images

### Bonus Points
- Add swipe gestures for touch devices
- Add keyboard navigation (Arrow Left/Right)
- Add image captions
- Add fade transition effect

---

## Question 8: Tabbed Interface
**Difficulty:** Intermediate  
**Likelihood:** 55%  
**Estimated Time:** 20-25 minutes

### Requirements
Create a tabbed interface component:

1. **Tabs**: Three tabs labeled "Home", "About", and "Contact"
2. **Content**: Each tab displays different content
3. **Active State**: Active tab should be visually distinct
4. **Switch Tabs**: Clicking a tab switches the displayed content
5. **Default Tab**: "Home" tab should be active by default

### Technical Requirements
- Use `useState` to track the active tab
- Use conditional rendering to display tab content
- Implement proper accessibility (ARIA attributes)
- Style active tab differently

### Expected Behavior
- Clicking a tab makes it active and shows its content
- Only one tab is active at a time
- Content switches smoothly (can add transitions)
- Active tab has distinct styling

### Tab Content
- **Home**: Welcome message and brief introduction
- **About**: Information about the project/company
- **Contact**: Contact form or contact information

### Bonus Points
- Add keyboard navigation (Arrow keys to switch tabs)
- Add URL hash routing (e.g., `#home`, `#about`)
- Add tab animations/transitions
- Make tabs responsive (stack on mobile)

---

## Question 9: Infinite Scroll List
**Difficulty:** Advanced  
**Likelihood:** 50%  
**Estimated Time:** 35-40 minutes

### Requirements
Implement an infinite scroll list that loads more data as user scrolls:

1. **Initial Load**: Fetch and display first 10 items
2. **Scroll Detection**: Detect when user scrolls near bottom
3. **Load More**: Automatically fetch next batch of items
4. **Loading Indicator**: Show loading spinner while fetching
5. **End State**: Show message when all data is loaded

### Technical Requirements
- Use `useState` for items list, loading state, page number, and hasMore flag
- Use `useEffect` with Intersection Observer API to detect scroll position
- Use `useCallback` to memoize scroll handler
- Fetch from paginated API endpoint

### API Endpoint
Use: `https://jsonplaceholder.typicode.com/posts?_page={page}&_limit=10`

### Expected Behavior
- Initially loads first 10 posts
- When user scrolls near bottom (e.g., 100px from bottom), fetch next page
- Append new items to existing list
- Show loading indicator during fetch
- Stop fetching when no more data available

### Bonus Points
- Add pull-to-refresh functionality
- Add virtual scrolling for better performance with large lists
- Add error handling and retry mechanism
- Add scroll position restoration

---

## Question 10: Modal with Overlay
**Difficulty:** Intermediate  
**Likelihood:** 70%  
**Estimated Time:** 25-30 minutes

### Requirements
Build a modal component with proper UX:

1. **Trigger**: Button to open the modal
2. **Overlay**: Dark backdrop behind modal
3. **Close Options**: 
   - Close button (X) in modal header
   - Click outside modal (on overlay) to close
   - Press ESC key to close
4. **Focus Trap**: Focus should be trapped inside modal when open
5. **Body Scroll Lock**: Prevent background scrolling when modal is open

### Technical Requirements
- Use `useState` for modal open/close state
- Use `useEffect` to:
  - Add/remove ESC key listener
  - Lock body scroll when modal opens
- Use `useRef` for focus management
- Use React Portal (optional but recommended) to render modal outside DOM hierarchy

### Expected Behavior
- Clicking trigger button opens modal
- Modal appears centered with overlay
- Clicking overlay or X button closes modal
- Pressing ESC closes modal
- Focus moves to modal when opened
- Background content is not scrollable when modal is open

### Bonus Points
- Add smooth open/close animations
- Add focus restoration (return focus to trigger button on close)
- Add multiple modals support
- Add modal size variants (small, medium, large)

---

## Question 11: Shopping Cart
**Difficulty:** Intermediate  
**Likelihood:** 65%  
**Estimated Time:** 30-35 minutes

### Requirements
Create a shopping cart component:

1. **Add Items**: Add products to cart with quantity
2. **Display Cart**: Show all items in cart with details
3. **Update Quantity**: Increase/decrease item quantity
4. **Remove Items**: Remove items from cart
5. **Calculate Total**: Display subtotal, tax, and total price
6. **Empty State**: Show message when cart is empty

### Technical Requirements
- Use `useReducer` for cart state management
- Cart actions: ADD_ITEM, REMOVE_ITEM, UPDATE_QUANTITY, CLEAR_CART
- Calculate totals dynamically
- Handle edge cases (negative quantities, invalid items)

### Expected Behavior
- Adding same item increases quantity (don't duplicate)
- Updating quantity to 0 removes item
- Total updates automatically on any change
- Cart persists across component re-renders

### Sample Product Structure
```javascript
{
  id: number,
  name: string,
  price: number,
  image: string
}
```

### Cart Item Structure
```javascript
{
  id: number,
  name: string,
  price: number,
  quantity: number
}
```

### Bonus Points
- Add localStorage persistence
- Add discount code functionality
- Add shipping cost calculation
- Add item image thumbnails in cart

---

## Question 12: Real-Time Clock
**Difficulty:** Beginner  
**Likelihood:** 60%  
**Estimated Time:** 15-20 minutes

### Requirements
Build a real-time clock component:

1. **Display Time**: Show current time in HH:MM:SS format
2. **Update Every Second**: Time updates automatically every second
3. **Date Display**: Optionally show current date
4. **12/24 Hour Format**: Toggle between 12-hour and 24-hour format
5. **Cleanup**: Properly clean up interval on unmount

### Technical Requirements
- Use `useState` for current time and format preference
- Use `useEffect` with `setInterval` to update time every second
- Clean up interval in useEffect cleanup function
- Format time appropriately based on 12/24 hour selection

### Expected Behavior
- Clock displays current time
- Updates every second smoothly
- Format toggle switches between 12-hour (AM/PM) and 24-hour
- No memory leaks (interval cleared on unmount)

### Bonus Points
- Add timezone selection
- Add stopwatch functionality
- Add alarm/timer feature
- Add beautiful clock face design

---

## Question 13: Drag-and-Drop Reorder
**Difficulty:** Advanced  
**Likelihood:** 45%  
**Estimated Time:** 35-40 minutes

### Requirements
Implement drag-and-drop functionality to reorder list items:

1. **Draggable Items**: Make list items draggable
2. **Visual Feedback**: Show drag preview and drop zones
3. **Reorder**: Allow reordering by dragging items
4. **Persistence**: Save new order (localStorage or API)
5. **Touch Support**: Work on touch devices (optional)

### Technical Requirements
- Use HTML5 Drag and Drop API
- Use `useRef` for drag-related DOM references
- Use `useState` for item list and drag state
- Handle drag events: `onDragStart`, `onDragOver`, `onDrop`, `onDragEnd`

### Expected Behavior
- User can click and drag any list item
- Visual indicator shows where item will be dropped
- Releasing item reorders the list
- New order is saved immediately

### Bonus Points
- Add smooth animations during drag
- Add drag handle (specific area to grab)
- Add undo/redo functionality
- Support nested drag-and-drop

---

## Question 14: Debounced Search Input
**Difficulty:** Intermediate  
**Likelihood:** 55%  
**Estimated Time:** 25-30 minutes

### Requirements
Create a search input with debouncing:

1. **Search Input**: Text input for search query
2. **Debounce**: Wait 300ms after user stops typing before triggering search
3. **API Call**: Fetch search results from API (or filter local data)
4. **Loading State**: Show loading indicator during search
5. **Results Display**: Show search results below input

### Technical Requirements
- Use `useState` for search term, results, and loading state
- Use `useEffect` with debounce logic (or `useCallback` with debounce)
- Use `useMemo` for filtered results (if filtering local data)
- Clean up timeout on unmount or when search term changes

### Expected Behavior
- User types in search input
- Search triggers 300ms after user stops typing
- Loading indicator shows during search
- Results update when search completes
- Typing again cancels previous search

### API Endpoint
Use: `https://jsonplaceholder.typicode.com/posts?q={searchTerm}` (or implement local filtering)

### Bonus Points
- Add search history
- Add keyboard navigation for results
- Add "Clear" button
- Add search suggestions/autocomplete

---

## Question 15: Multi-Step Form Wizard
**Difficulty:** Advanced  
**Likelihood:** 50%  
**Estimated Time:** 40-45 minutes

### Requirements
Build a multi-step registration form:

1. **Three Steps**: 
   - Step 1: Personal Info (name, email)
   - Step 2: Account Details (username, password)
   - Step 3: Confirmation (review and submit)
2. **Navigation**: Next/Previous buttons to move between steps
3. **Progress Indicator**: Show current step (e.g., "Step 1 of 3")
4. **Validation**: Validate each step before allowing next
5. **Form State**: Maintain form data across steps
6. **Submit**: Final submission on last step

### Technical Requirements
- Use `useState` for current step and form data
- Use `useContext` (optional) to share form state across components
- Validate each step before progression
- Display validation errors per step

### Expected Behavior
- User fills Step 1, clicks "Next" (validates, then moves to Step 2)
- Can go back to previous steps
- Form data persists when navigating between steps
- Final step shows summary and submit button
- On submit, show success message

### Bonus Points
- Add step indicator (visual progress bar)
- Add form data persistence (localStorage)
- Add "Save Draft" functionality
- Add field-level validation with error messages

---

## Question 16: Star Rating Component
**Difficulty:** Beginner  
**Likelihood:** 70%  
**Estimated Time:** 20-25 minutes

### Requirements
Create an interactive star rating component:

1. **Display Stars**: Show 5 stars (empty by default)
2. **Click to Rate**: Click a star to set rating (1-5)
3. **Hover Effect**: Stars fill on hover up to hovered star
4. **Visual Feedback**: Filled stars are visually distinct (color/gold)
5. **Display Rating**: Show current rating value (e.g., "4 out of 5")

### Technical Requirements
- Use `useState` for rating value and hover state
- Handle click and hover events
- Use conditional rendering for filled/empty stars
- Support both controlled and uncontrolled modes

### Expected Behavior
- Hovering over stars shows preview (fills up to hovered star)
- Clicking a star sets the rating
- Rating persists after click
- Visual distinction between filled and empty stars

### Bonus Points
- Add half-star ratings
- Add read-only mode
- Add size variants (small, medium, large)
- Add animation on click

---

## Question 17: Progress Bar with Timer
**Difficulty:** Intermediate  
**Likelihood:** 60%  
**Estimated Time:** 20-25 minutes

### Requirements
Build an animated progress bar:

1. **Progress Bar**: Visual bar that fills from 0% to 100%
2. **Timer**: Complete animation over 10 seconds
3. **Percentage Display**: Show current percentage
4. **Controls**: Start, Pause, and Reset buttons
5. **Smooth Animation**: Progress updates smoothly

### Technical Requirements
- Use `useState` for progress percentage and timer state
- Use `useEffect` with `setInterval` to update progress
- Clean up interval properly
- Handle pause/resume functionality

### Expected Behavior
- Clicking "Start" begins progress from current value
- Progress increases smoothly over time
- "Pause" stops the progress
- "Reset" sets progress back to 0%
- Percentage updates in real-time

### Bonus Points
- Add customizable duration
- Add completion callback
- Add multiple progress bars
- Add step-based progress (instead of time-based)

---

## Question 18: Autocomplete Dropdown
**Difficulty:** Intermediate  
**Likelihood:** 55%  
**Estimated Time:** 30-35 minutes

### Requirements
Create an autocomplete input component:

1. **Search Input**: Text input for user query
2. **Dropdown**: Show suggestions below input as user types
3. **Filtering**: Filter suggestions based on input (case-insensitive)
4. **Keyboard Navigation**: 
   - Arrow keys to navigate suggestions
   - Enter to select
   - Escape to close
5. **Click to Select**: Click suggestion to select it
6. **Highlight Match**: Highlight matching text in suggestions

### Technical Requirements
- Use `useState` for input value, suggestions, selected index, and open state
- Use `useMemo` to filter suggestions
- Use `useEffect` to handle keyboard events
- Handle focus and blur events

### Expected Behavior
- Typing shows filtered suggestions
- Arrow keys navigate through suggestions
- Enter selects highlighted suggestion
- Clicking suggestion selects it and closes dropdown
- Input shows selected value

### Sample Data
```javascript
const suggestions = [
  "Apple", "Banana", "Cherry", "Date", "Elderberry",
  "Fig", "Grape", "Honeydew", "Kiwi", "Lemon"
];
```

### Bonus Points
- Add loading state for async suggestions
- Add "No results" message
- Add multi-select support
- Add chip/tag display for selected items

---

## Question 19: File Upload with Preview
**Difficulty:** Advanced  
**Likelihood:** 40%  
**Estimated Time:** 35-40 minutes

### Requirements
Build a file upload component:

1. **File Input**: Standard file input (hidden, styled button)
2. **Drag and Drop**: Support dragging files onto drop zone
3. **Preview**: Show image preview after selection
4. **Multiple Files**: Support uploading multiple images
5. **File Validation**: 
   - Only accept image files (jpg, png, gif)
   - Max file size: 5MB
   - Show error for invalid files
6. **Remove Files**: Allow removing selected files before upload

### Technical Requirements
- Use `useRef` for file input element
- Use `useState` for selected files and preview URLs
- Handle drag and drop events
- Use FileReader API for image preview
- Validate file type and size

### Expected Behavior
- Clicking button opens file picker
- Dragging files onto drop zone selects them
- Selected images show preview thumbnails
- Invalid files show error message
- Can remove files before upload
- Upload button (optional) submits files

### Bonus Points
- Add progress indicator for upload
- Add image cropping/resizing
- Add file compression
- Add upload to cloud storage (e.g., Cloudinary)

---

## Question 20: Collapsible Sidebar
**Difficulty:** Intermediate  
**Likelihood:** 65%  
**Estimated Time:** 25-30 minutes

### Requirements
Create a responsive sidebar component:

1. **Toggle Button**: Button to open/close sidebar
2. **Sidebar Menu**: Navigation menu with multiple items
3. **Overlay**: Dark overlay when sidebar is open (mobile)
4. **Responsive**: 
   - Desktop: Sidebar can be persistent or collapsible
   - Mobile: Sidebar overlays content, closes on overlay click
5. **Smooth Animation**: Slide in/out animation
6. **Close on Click**: Close sidebar when clicking menu item (mobile)

### Technical Requirements
- Use `useState` for sidebar open/close state
- Use `useEffect` to handle window resize and media queries
- Use CSS transitions for animations
- Handle overlay click to close

### Expected Behavior
- Toggle button opens/closes sidebar
- Sidebar slides in from left (or right)
- On mobile, overlay appears and clicking it closes sidebar
- Smooth slide animation
- Responsive behavior based on screen size

### Bonus Points
- Add sidebar collapse (icon-only mode on desktop)
- Add keyboard shortcut (e.g., Ctrl+B to toggle)
- Add sidebar state persistence
- Add nested menu items

---

## Question 21: Pagination Table
**Difficulty:** Intermediate  
**Likelihood:** 50%  
**Estimated Time:** 30-35 minutes

### Requirements
Build a data table with pagination:

1. **Table Display**: Show data in table format with columns
2. **Pagination**: Display 10 items per page
3. **Navigation**: Previous/Next buttons and page numbers
4. **Page Info**: Show "Page X of Y" and total items
5. **Data Source**: Fetch from API or use local data

### Technical Requirements
- Use `useState` for current page, data, and total pages
- Calculate pagination logic (slice array or use API pagination)
- Handle edge cases (first page, last page, empty data)
- Use `useEffect` to fetch data when page changes (if using API)

### Expected Behavior
- Table shows 10 items per page
- Clicking page number or Next/Previous changes page
- Previous button disabled on first page
- Next button disabled on last page
- Page numbers update based on current page

### API Endpoint
Use: `https://jsonplaceholder.typicode.com/posts?_page={page}&_limit=10`

### Bonus Points
- Add items per page selector (10, 20, 50)
- Add search/filter functionality
- Add sorting by columns
- Add row selection (checkboxes)

---

## Question 22: Error Boundary Wrapper
**Difficulty:** Advanced  
**Likelihood:** 45%  
**Estimated Time:** 30-35 minutes

### Requirements
Create an Error Boundary component:

1. **Catch Errors**: Catch JavaScript errors in child components
2. **Fallback UI**: Display user-friendly error message
3. **Error Info**: Show error details (optional, for development)
4. **Reset Option**: Provide button to reset/retry
5. **Logging**: Log errors to console or error service

### Technical Requirements
- Must be a class component (Error Boundaries require class components)
- Implement `componentDidCatch` lifecycle method
- Use `getDerivedStateFromError` to update state
- Wrap components that might throw errors

### Expected Behavior
- When child component throws error, Error Boundary catches it
- Displays fallback UI instead of crashing entire app
- Shows error message and retry button
- Error is logged for debugging

### Usage Example
```jsx
<ErrorBoundary>
  <ComponentThatMightError />
</ErrorBoundary>
```

### Bonus Points
- Add error reporting service integration
- Add different fallback UIs for different error types
- Add error boundary hierarchy (nested boundaries)
- Add error recovery strategies

---

## Question 23: Custom Hook for Fetching
**Difficulty:** Advanced  
**Likelihood:** 55%  
**Estimated Time:** 30-35 minutes

### Requirements
Create a reusable `useFetch` custom hook:

1. **Hook Interface**: `useFetch(url, options)`
2. **Return Values**: `{ data, loading, error, refetch }`
3. **Auto Fetch**: Automatically fetches on mount and when URL changes
4. **Manual Refetch**: Provide `refetch` function to manually trigger fetch
5. **State Management**: Handle loading, error, and data states

### Technical Requirements
- Create custom hook following React hooks rules
- Use `useState` for data, loading, and error
- Use `useEffect` to handle fetching
- Use `useCallback` for refetch function
- Handle cleanup (cancel requests on unmount)

### Expected Behavior
- Hook fetches data when component mounts
- Returns loading state during fetch
- Returns data on success
- Returns error on failure
- Refetch function allows manual data refresh

### Usage Example
```jsx
function PostsList() {
  const { data, loading, error, refetch } = useFetch(
    'https://jsonplaceholder.typicode.com/posts'
  );

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  
  return (
    <div>
      <button onClick={refetch}>Refresh</button>
      {/* Render posts */}
    </div>
  );
}
```

### Bonus Points
- Add request cancellation (AbortController)
- Add caching mechanism
- Add retry logic on failure
- Add dependency array for conditional fetching

---

## Question 24: Optimistic Todo Update
**Difficulty:** Advanced  
**Likelihood:** 35%  
**Estimated Time:** 40-45 minutes

### Requirements
Implement optimistic updates for todo operations:

1. **Optimistic Add**: Add todo to UI immediately, then sync with API
2. **Optimistic Update**: Update todo in UI immediately, then sync
3. **Optimistic Delete**: Remove todo from UI immediately, then sync
4. **Error Handling**: Revert changes if API call fails
5. **Loading States**: Show loading indicators during sync

### Technical Requirements
- Use `useReducer` for complex state management
- Maintain both optimistic state and server state
- Handle API calls asynchronously
- Implement rollback mechanism on error
- Show error messages and allow retry

### Expected Behavior
- User adds todo → appears immediately → API call in background
- If API succeeds → todo persists
- If API fails → todo removed, error shown, user can retry
- Same behavior for update and delete operations

### API Endpoints (Mock)
- POST `/todos` - Create todo
- PUT `/todos/:id` - Update todo
- DELETE `/todos/:id` - Delete todo

### Bonus Points
- Add undo functionality (revert last action)
- Add retry mechanism with exponential backoff
- Add queue for offline operations
- Add conflict resolution for concurrent updates

---

## Question 25: Theme Toggle with Context
**Difficulty:** Intermediate  
**Likelihood:** 60%  
**Estimated Time:** 30-35 minutes

### Requirements
Implement a dark/light theme system:

1. **Theme Toggle**: Button to switch between light and dark themes
2. **Context API**: Use Context to share theme across all components
3. **Persistence**: Save theme preference to localStorage
4. **Apply Theme**: Apply theme classes/styles to entire app
5. **Multiple Components**: Theme should work across multiple components

### Technical Requirements
- Create ThemeContext using `createContext`
- Create ThemeProvider component
- Use `useContext` hook in consuming components
- Use `useState` for theme state
- Use `useEffect` to load/save theme from localStorage

### Expected Behavior
- Toggle button switches between light/dark themes
- Theme applies to all components using the context
- Theme preference persists across page refreshes
- Smooth transition between themes

### Implementation Structure
```jsx
// ThemeContext.js
export const ThemeContext = createContext();

// ThemeProvider.js
export function ThemeProvider({ children }) {
  // Theme logic here
}

// App.js
<ThemeProvider>
  <AppContent />
</ThemeProvider>

// ThemedComponent.js
const { theme, toggleTheme } = useContext(ThemeContext);
```

### Bonus Points
- Add system theme detection (prefers-color-scheme)
- Add multiple theme options (light, dark, auto)
- Add theme transition animations
- Add theme-specific component variants

---

## Tips for Success

### Before You Start Coding
1. **Clarify Requirements**: Ask questions about edge cases and constraints
2. **Plan Your Approach**: Think about component structure and state management
3. **Consider Performance**: Think about memoization, optimization opportunities
4. **Think About UX**: Consider loading states, error handling, empty states

### While Coding
1. **Start Simple**: Get basic functionality working first
2. **Add Features Incrementally**: Build up complexity step by step
3. **Test Edge Cases**: Handle empty states, errors, boundary conditions
4. **Keep Code Clean**: Use meaningful variable names, add comments where needed

### Best Practices
- Use functional components with hooks
- Implement proper error handling
- Add loading and empty states
- Consider accessibility (ARIA attributes, keyboard navigation)
- Optimize re-renders with `useMemo` and `useCallback` when appropriate
- Clean up effects and intervals properly
- Use TypeScript for type safety (if applicable)

### Common Pitfalls to Avoid
- Forgetting to clean up intervals/timeouts in `useEffect`
- Not handling loading and error states
- Missing dependency arrays in `useEffect`
- Creating unnecessary re-renders
- Not validating user input
- Ignoring accessibility requirements

---

## Resources

### React Documentation
- [React Hooks](https://react.dev/reference/react)
- [useState](https://react.dev/reference/react/useState)
- [useEffect](https://react.dev/reference/react/useEffect)
- [useContext](https://react.dev/reference/react/useContext)
- [useReducer](https://react.dev/reference/react/useReducer)
- [Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)

### APIs for Testing
- [JSONPlaceholder](https://jsonplaceholder.typicode.com/) - Fake REST API
- [ReqRes](https://reqres.in/) - Fake user API
- [Random User API](https://randomuser.me/api/) - Random user data

### Practice Platforms
- CodeSandbox
- StackBlitz
- Local development with Create React App or Vite

---

**Good luck with your coding practice! 🚀**

