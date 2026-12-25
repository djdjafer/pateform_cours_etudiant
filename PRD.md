# PRD - IA Pedagogical Platform

## Product
Complete, modern, interactive and functional website dedicated to the subject **"Elements of Applied Artificial Intelligence"** at the university.

### Target audience
- University students (bachelor's or advanced master's level)
- Instructor: Djelloul Djafer (djdjafer@gmail.com), pedagogical manager and main administrator

### MVP scope
Initial launch covering **Module 1** of the official program (not the entire program at once). The 14 sections of the specifications will be iterated, but the MVP will focus on:
- Sign-up / login
- Home page with visual identity
- Basic student dashboard
- Auto-correcting QCM (section 7)
- Navigation between sections (section 12)

### Priority functional requirements

| ID | Feature | Why | MVP status |
|----|---------|-----|------------|
| F1 | Authentication (student / admin) | Separate accesses: students see content, admin manages registrations and content | ✅ |
| F2 | Sign-up + admin validation | Flow specified in the requirements: students create an account, wait for Djelloul Djafer's approval | ✅ |
| F3 | Home page with visual identity | Display university logo, Mr. Djafer's photo, name, sign-up/login buttons | ✅ |
| F4 | Student dashboard | See available courses, QCM to answer, progress | ✅ |
| F5 | Interactive QCM | Question + multiple proposals → immediate response with detailed correction, score recorded | ✅ |
| F6 | Navigation between sections | Sidebar or header menu with all sections (Home, Courses, QCM, Exercises, TP, etc.) | ✅ |
| F7 | Grading / progress system | Student sees which QCM/exercises completed, their progress percentage | ⏳ (iteration 2) |
| F8 | Session management | Student stays logged in (no unexpected disconnection) | ✅ |
| F9 | Interactive ML/DL algorithm visualizations | Explore algorithms (k-means, SVM, neural networks) with sliders to modify parameters and see effects in real time — compliant with specifications section 11 (Pedagogical interactivity) | ⏳ (iteration 3) |

### Non-functional requirements

- **Language**: English only (in compliance with specifications section 13)
- **Responsive**: Must work on desktop, tablet and smartphone
- **Security**: Secure Python execution (sandbox), no API key exposure
- **Performance**: Python code execution time ≤ 10 seconds per student
- **Accessibility**: Sufficient contrast, keyboard navigation, alternative texts for images

### Success criteria (MVP)
- [ ] A student can sign up → receive a validation email → log in
- [ ] Once logged in, see the home page with visual identity
- [ ] Access the dashboard with at least 1 working QCM
- [ ] The admin can validate a registration from an admin panel
- [ ] The site is accessible on mobile without critical error

### Identified external dependencies
- **logo_univ.png** — already present at the project root
- **photo_djelloul.jpg** — already present at the project root
- **Eléments_IA_appliquée.pdf** — official program, to be referenced but not fully transcribed in the MVP
- **COURS_AI_Complet.pdf** — complete handbook course (180 pages), main support consulted by students in the application (generated from `contenu_pedagogique/COURS_AI_Complet.tex`)
- **Recommended libraries**: Web framework (to be defined), python-docx for PPT generation, secure Python execution library

### What NOT to do in MVP
- Do not build the other two subjects (wait for Module 1 validation)
- Do not generate artificial photographs of the instructor or logo (section 4 of the specifications)
- Do not attempt to reproduce a mockup with empty pages (final instruction of the document)
- Do not include the entire official program at once (focus on Module 1 only)