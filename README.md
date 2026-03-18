# BookingSlots Demo

This project implements a small booking system with different user roles, optimistic updates, rollback handling, and client-side deadline expiry.

The focus is on state modeling and predictable behavior rather than UI complexity.

----

## Pre-start Decisions

Before starting, I made a few decisions to keep the implementation simple and consistent.

### 1. Keep UI logic in one place

All UI-related decisions are handled in a single function: `deriveSlotViewState`.

It takes the slot, reservation, and current viewer and returns what the UI should display (title, subtitle, and available actions).

This avoids spreading conditional logic across components and makes the behavior easy to test.

---

### 2. Separate slots and reservations

I kept slots and reservations as separate pieces of state instead of nesting them.

- slots represent the base data  
- reservations represent user actions  

This made it easier to handle transitions, rollback, and expiry without tightly coupling everything together.

---

### 3. Handle actions as state transitions

Actions like reserve, confirm, and cancel are handled inside the store.

Each action:
- updates the state immediately  
- performs an async operation  
- rolls back if something fails  

This keeps the components simple and puts all the logic in one place.

---

## State Management

I used Zustand for state management.

It’s lightweight and gives direct access to the current state, which is useful for implementing rollback. It also makes it easy to keep async logic close to the state without extra structure.

For this size of project, it felt like the right balance between simplicity and control.

---

## Optimistic Updates and Rollback

User actions update the UI immediately.

Before making the async call, I store a snapshot of the current state. If the request fails, the previous state is restored and an error message is shown.

This keeps the UI responsive while still handling failures correctly.

---

## Deadline Expiry

Expiry is handled on the client using `setTimeout`.

Each reservation schedules a timer based on its deadline. When the timer fires:
- the slot becomes available again  
- the reservation is removed  
- an expiry message is shown  

Timers are cleared if the reservation is confirmed or cancelled, so they don’t fire later.

---

## What I Would Add With More Time

- disable buttons while requests are in progress  
- Better UX for expiry of a request in the operator side   
- Better UX for a pending request for the one who requested and the other requesters

---

## Summary

The implementation focuses on keeping state transitions clear and predictable, separating logic from UI, and handling async behavior safely.