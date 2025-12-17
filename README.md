# React Spreadsheet Engine

A lightweight, high-performance spreadsheet application built with React. This engine supports real-time formula evaluation, cell dependencies, and circular reference detection.

[🌐 Spreadsheet Live ](https://spreadsheet-engine.vercel.app/) 


## 🚀 Features

- **10x10 Grid**: Interactive grid with columns A-J and rows 1-10.
- **Formula Support**:
  - Basic arithmetic: `+`, `-`, `*`, `/`
  - Parentheses for grouping: `(A1 + B2) * 2`
  - Cell references: `A1`, `Z9`, etc.
- **Dependency Management**:
  - Automatically updates dependent cells when a referenced cell changes.
  - Uses a dependency graph to ensure efficient recalculation.
- **Error Handling**:
  - **#CIRCULAR**: Detects and prevents infinite loops (e.g., A1 references B1, B1 references A1).
  - **#ERROR**: Handles malformed formulas.
  - **#DIV/0!**: Handles division by zero.
- **Clean UI**: Dark mode inspired design with clear focus states and error indicators.

## 🛠️ Tech Stack

- **React**: UI Library
- **Vite**: Build tool for fast development
- **JavaScript (ES6+)**: Core logic
- **CSS3**: Styling

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/amriteshraj98/Spreadsheet-Engine.git
   cd Spreadsheet-Engine
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   The app will run at `http://localhost:5173`.

## 💡 Usage Guide

### Editing Cells
- Click any cell to enter **Edit Mode**.
- Type a value (number or text) or a formula starting with `=`.
- Press **Enter** or click away to save.

### Writing Formulas
- **Simple Math**: `=10+5`
- **Cell References**: `=A1+B1`
- **Complex Expressions**: `=(A1*2) + (B3/4)`

### Error States
- If you create a circular dependency (e.g., A1 depends on B1, and B1 depends on A1), both cells will show `#CIRCULAR`.
- Invalid syntax will display `#ERROR`.

## 🏗️ Architecture

The application separates state management from UI rendering:

- **`useSpreadsheet` Hook**: Manages the grid state, handles updates, builds the dependency graph, and detects cycles.
- **`formulaParser` Utility**: A custom parser using the Shunting-yard algorithm to evaluate mathematical expressions and resolve cell references.
- **Components**:
  - `Grid`: Renders the layout.
  - `Cell`: Handles individual cell interaction and display logic.

## 🔮 Future Improvements

- [ ] Dynamic grid resizing (add rows/cols).
- [ ] Range functions (e.g., `=SUM(A1:A5)`).
- [ ] Save/Load functionality (Local Storage or Backend).
- [ ] Undo/Redo history stack.

## 📄 License

MIT
