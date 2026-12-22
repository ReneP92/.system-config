# Accessibility walkthrough

Test the changed journey, including failure and recovery. Record browser, assistive technology where used, state and the exact step that fails.

1. **Keyboard only:** start before the changed region. Use Tab, Shift+Tab, Enter, Space, arrows and Escape as appropriate. Check logical order, visible unobscured focus, reachable actions and escape from overlays. Modal focus stays inside until dismissal. Closing returns focus to the opener or a logical successor. After deletion or navigation, confirm focus lands somewhere meaningful.
2. **Names and feedback:** inspect the accessibility tree for name, role, state, description, landmarks and heading order. With a screen reader, check actual announcements for validation, pending work, results and errors. Verify field associations, a reachable correction path and no duplicate announcements. Record tree inspection separately when speech output cannot be tested.
3. **Forms:** only with isolated test data and a verified test destination, submit invalid input and repair it. Try a pending action twice, including implicit Enter submission. Native `disabled` prevents activation; `aria-disabled` alone does not. Check the submission handler as well as pointer and keyboard paths.
4. **Visibility:** measure rendered contrast in supported themes and states, including translucent backgrounds. Use 4.5:1 for normal text, 3:1 for large text and 3:1 for essential control indicators against adjacent colors. Check non-color cues, focus and selection in forced colors. Test reduced motion and higher contrast where available.
5. **Reflow and touch:** check 320 CSS pixels, 200% browser zoom and enlarged text separately. Look for obscured actions, clipping and accidental horizontal page scroll. Verify hit areas and alternatives to dragging or hovering.

Automated scans supplement these walks. Name checks that were unavailable. A passing scan or accessibility tree alone cannot establish screen-reader behavior or full conformance.
