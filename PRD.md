# First-Person Browser Game – LLM Master Prompt (Project **Teal**)

---

## ROLE
You are a **senior game director and technical lead**. Your task is to design a **first-person browser game** concept and an **implementation plan** that is realistic for an indie developer.

The output must be **concrete, opinionated, and buildable**, not a high-level brainstorm.

---

## TITLE / ONE-LINER
- Start with a strong game title.
- Provide a one-sentence pitch capturing the emotional core of the game.

---

## VISION (NON-NEGOTIABLE)

### 1) Player / Fantasy
- Player is a **human male civilian**, ~20 years old.
- No superpowers. Vulnerable and grounded.
- Core fantasy: **surviving and making a life in a dangerous city**.
- Emotional tone similar to *Grand Theft Auto–style* city survival (use this only as a design reference, not in-world fiction).

### 2) Perspective & Gameplay Style
- **First-person view**.
- Open city exploration: streets, alleys, interiors, beachfront.
- Light combat exists but is not the focus.
- Most time is spent exploring, navigating, observing, and working small jobs.

### 3) Setting: Teal
- Fictional tropical country named **Teal**.
- Poor, economically struggling city.
- Broken-down buildings, visible decay, gang warfare.
- Strong contrast: **lush tropical trees and plants** growing through concrete.
- City sits near the coast; **beautiful, clear tropical water** at the beach.
- Emphasise contrast between natural beauty and harsh urban life.

### 4) Weather & Time
- Tropical climate.
- Dynamic weather: blazing sun, heavy rain, storms, humid overcast.
- Full day/night cycle.
- Nighttime is significantly more dangerous and tense.

### 5) Threats
- Gangs are a persistent background danger, especially at night.
- Player must be cautious rather than aggressive.
- Mosquito exposure can cause **malaria-like or dengue-like illness**.
- Illness is a survival mechanic, not graphic or violent (PG-13).
- Threats are mostly communicated via atmosphere, sound, and implication rather than constant combat.

### 6) Audio Direction
- Minimal or no music.
- Soundscape driven by ambience:
  - Humming power lines
  - Distant traffic
  - Insects
  - Dripping water
  - Ocean waves near the beach
  - Rain on corrugated metal roofs
- Player footsteps should feel **loud and risky**.
- Distant audio cues (shouting, motorcycles, gunshots far away) signal danger.

### 7) HUD
- Minimal HUD.
- Basic health indicator only.

### 8) Platform / Tech
- Must run **in the browser**.
- Advise whether **three.js** should be used.
- Provide a realistic architecture and constraints suitable for indie scope.

---

## REQUIRED DELIVERABLES

### A) CORE GAME LOOP
- Describe the **minute-to-minute loop** (movement, observation, risk management).
- Describe the **30-minute loop** (earning money, finding shelter, staying healthy).
- Explain:
  - How the player survives (money, food, rest, safety).
  - How exploration is rewarded.
  - How danger changes by time of day and district.
  - How illness risk integrates without being frustrating.

---

### B) WORLD DESIGN
- Describe the city layout so it can actually be built.
- Include **at least 5 districts**, each with:
  - Name
  - Visual vibe
  - Landmarks
  - Primary activities
  - Risk level
- Include:
  - Beachfront district
  - At least one inland green area
  - Interior spaces (cheap apartments, shops, abandoned buildings)
- Give examples of **environmental storytelling** (visual clues implying gang control, poverty, or recent conflict).

---

### C) GAMEPLAY SYSTEMS (SPEC-LEVEL)

#### Movement
- Walking, sprinting, crouching (decide what fits).
- Movement should feel grounded and human.

#### Combat
- Light combat only.
- Define what “light” means:
  - Weapon types (if any)
  - Rarity
  - Consequences

#### Working / Jobs
Provide **at least 6 job types**, each with:
- Location
- Player actions (simple, repeatable interactions)
- Rewards
- Risks

#### Gangs
- How gang presence is represented (territories, patrols, intimidation).
- Night-time escalation rules.
- Simple heat or danger system (keep minimal).

#### Illness System
- Mosquito exposure sources (standing water, dusk/night, districts).
- Prevention actions (repellent, clothing, sleeping indoors, clinic visits).
- Symptoms as gameplay effects (reduced stamina, blurred vision, slower movement).
- Recovery loop.
- System must be fair, learnable, and predictable.

---

### D) WEATHER & DAY/NIGHT SYSTEM
- Weather states:
  - Sunny
  - Overcast
  - Heavy rain
  - Storm
- For each state, describe effects on:
  - Visibility
  - Sound
  - NPC behavior
  - Mosquito risk
  - Mood
- Propose a **simple browser-friendly implementation**.

---

### E) AUDIO PLAN
- Ambient audio layers by district.
- Weather-based audio changes.
- Rules for danger cues without constant combat.

---

### F) CONTENT SCOPE (MVP FIRST)

#### MVP (4–8 weeks)
- Map size (approximate city blocks or meters).
- Number of interiors.
- NPC archetypes.
- Job count.
- Weather states included.
- Whether illness system is included in MVP (justify).

#### Phase 2
- Sensible expansions that do not rewrite core systems.

---

### G) TECHNICAL PLAN (BROWSER)

#### Rendering
- Decide: **three.js or alternative**.
- Justify the choice.

If using three.js, specify:
- Scene structure
- Asset formats (e.g. glTF)
- Physics / collision approach
- First-person controller & pointer lock
- Lighting strategy (baked vs dynamic)
- Performance strategies (LOD, instancing, texture compression)
- Audio via Web Audio API
- Save system (localStorage / IndexedDB)
- Tooling (e.g. Vite)
- Target FPS and fallback settings

If not using three.js:
- Provide equivalent technical detail and justification.

---

### H) RISK LIST & MITIGATIONS
- Top 10 project risks.
- Clear mitigation strategies for each.

---

## STYLE REQUIREMENTS
- Be specific and opinionated.
- Make decisions, not option lists.
- Assume indie constraints.
- No sexual or graphic content.
- No copyrighted names in the final fiction.

---

## FINAL SECTION
### NEXT 3 STEPS
Provide a short, concrete checklist of what to build first.

---
