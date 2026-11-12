# Graph Generator

A modern, interactive web application for plotting mathematical equations on a 2D Cartesian coordinate system. Built with React, Mafs, and Math.js, it provides a smooth and intuitive experience for visualizing mathematical functions.

![React](https://img.shields.io/badge/React-19.2.6-61DAFB?style=flat&logo=react)
![Vite](https://img.shields.io/badge/Vite-8.0.12-646CFF?style=flat&logo=vite)
![Mafs](https://img.shields.io/badge/Mafs-0.21.0-FF6B6B?style=flat)
![Math.js](https://img.shields.io/badge/Math.js-15.2.0-4B8BBE?style=flat)
![License](https://img.shields.io/badge/License-MIT-yellow)

## 📖 Overview

**Graph Generator** is a lightweight, single-page application (SPA) that allows users to enter mathematical functions such as `x^3`, `sin(x)`, or `e^x` and instantly visualize the corresponding graph on an interactive 2D coordinate system.

The application uses **Mafs** for declarative and interactive graphing and **Math.js** for parsing and evaluating mathematical expressions.

Built with **React 19** and **Vite**, Graph Generator provides a fast development experience and optimized production builds. It also includes equation history, smooth zooming, panning, dynamic grid scaling, and responsive design.

## ✨ Features

- **Interactive Graphing** – Plot mathematical functions of `x` in real time.
- **Equation History** – Automatically stores the last 5 unique equations for quick access.
- **Keyboard Support** – Press `Enter` to submit and plot an equation.
- **Smooth Zoom & Pan**
  - Zoom in and out using dedicated controls.
  - Mouse wheel zooming with cursor-centered scaling.
  - Reset the graph to the default view.
- **Dynamic Grid & Labels** – Grid spacing and axis labels adapt based on the current zoom level.
- **Error Handling** – Invalid mathematical expressions are safely handled without crashing the application.
- **Responsive Design** – Works across different screen sizes.
- **Simple Interface** – Minimal UI focused on quick and easy mathematical visualization.

## 🛠 Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | React 19.2.6 |
| **Build Tool** | Vite 8.0.12 |
| **Graphing Library** | Mafs 0.21.0 |
| **Math Engine** | Math.js 15.2.0 |
| **Linting** | ESLint 10.3.0 |
| **License** | MIT |

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- **Node.js** (v18 or higher recommended)
- **npm** (included with Node.js)

### Installation

#### 1. Clone the repository

```bash
git clone https://github.com/upadhyayaditya7/graph-generator.git
cd graph-generator

2. Install dependencies
npm install

3. Start the development server
npm run dev

4. Open the application
Open the local URL shown in your terminal. By default, Vite typically runs the application at:
http://localhost:5173

📜 Available Scripts
Command	Description
npm run dev	Starts the Vite development server
npm run build	Builds the application for production
npm run preview	Locally previews the production build
npm run lint	Runs ESLint to check for code issues


📂 Project Structure
graph-generator/
├── public/                 # Static assets
├── src/
│   ├── assets/             # Images, fonts, etc.
│   ├── App.css             # Main component styles
│   ├── App.jsx             # Core application logic and UI
│   ├── index.css           # Global styles
│   └── main.jsx            # Application entry point
├── .gitignore
├── eslint.config.js        # ESLint configuration
├── index.html              # HTML template
├── package.json            # Project metadata and dependencies
├── package-lock.json
├── vite.config.js          # Vite configuration
└── LICENSE                 # MIT License

🎯 Usage
1. Enter an Equation
Enter a mathematical function of x into the input field.

Examples:
x^2
x^3
sin(x)
cos(x)
e^x
1/x

2. Plot the Graph
Press Enter to render the graph and add the equation to your history.
3. Navigate the Graph
- Use Zoom In to zoom into the graph.
- Use Zoom Out to zoom out.
- Use the mouse wheel to zoom around the cursor position.
- Click and drag to navigate the graph when supported by the graphing interface.
4. Reset the View
Use the Reset button to restore the default coordinate range:
X: [-10, 10]
Y: [-10, 10]

5. Use Equation History
Previously entered equations are displayed in the history section. Click an equation to quickly plot it again.

The application keeps the last 5 unique equations.
🤝 Contributing
Contributions are welcome!

To contribute:
1. Fork the repository.
2. Create a new branch:
git checkout -b feature/your-feature-name

3. Make your changes.
4. Run the linter:
npm run lint

5. Commit your changes:
git commit -m "Add some feature"

6. Push your branch:
git push origin feature/your-feature-name

7. Open a Pull Request.
Please keep the code clean and consistent with the existing project structure. Contributions should also include appropriate documentation and tests where applicable.
📄 License
This project is licensed under the MIT License. See the LICENSE file for details.
👨‍💻 Author
Aditya Upadhyay
⭐ If you find this project useful, consider giving the repository a star!
