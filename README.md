# Dashboard Builder (PHP + MySQL)

A simple dashboard builder where you can add **Text**, **Image**, and **Chart** blocks, drag and resize them, and save the layout to a **MySQL** database.

- Each block is **draggable** and **resizable**
- Text has **rich formatting** (bold, italic, font-size)
- Images are uploaded and stored in `public/uploads/`
- Charts are drawn using **HTML5 Canvas** (no external libraries)
- Layout (position, size, content) is stored in MySQL and loaded on reload
- Includes **Edit Mode** and **View Mode**:
  - Edit Mode: you can drag, resize, edit text
  - View Mode: blocks look like a clean dashboard (no boxes)

---

## 1. Project Structure

```text
dashboard-builder-php/
├── api/
│   ├── load_layout.php     # Fetch layout from DB
│   ├── save_layout.php     # Save layout to DB
│   └── upload.php          # Handle image uploads
├── public/
│   ├── index.html          # Main dashboard builder UI (HTML + JS + CSS)
│   └── uploads/            # Uploaded images are stored here
├── sql/
│   └── schema.sql          # MySQL schema (database + layouts table)
├── config.php              # Database connection (PDO)
└── README.md               # This file
