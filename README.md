# DuckDB Shell App

A modern **in-browser SQL shell interface** for DuckDB, built with Next.js 15, TypeScript, and Tailwind CSS. This application provides an interactive environment for executing SQL queries directly in your web browser with a terminal-like interface and advanced data visualization capabilities.

## 🌐 In-Browser SQL Experience

This application runs entirely in your web browser, providing:
- **Zero Installation**: No need to install DuckDB or any database software
- **Cross-Platform**: Works on any device with a modern web browser
- **Instant Access**: Start querying data immediately without setup
- **Secure**: All processing happens client-side in your browser
- **Offline Capable**: Can work with local data files once fully integrated

## Features

### 🖥️ Interactive SQL Shell
- Terminal-style interface for entering SQL queries
- Command history navigation with arrow keys
- Support for shell commands (`.help`, `.tables`, `.schema`, etc.)
- Real-time query execution feedback

### 🌐 Browser-Native Experience
- **No Installation Required**: Run SQL queries directly in your browser
- **Cross-Platform Compatibility**: Works on Windows, macOS, Linux, and mobile devices
- **Instant Startup**: No waiting for database servers or installations
- **Secure by Design**: All data processing happens client-side

### 📊 Advanced Data Grid
- Powered by AG Grid for high-performance data display
- Sorting, filtering, and pagination
- Row selection and column resizing
- Responsive design for various screen sizes

### 🎨 Modern UI/UX
- Clean, professional interface with dark/light theme support
- Resizable terminal panel
- Multiple query result tabs
- Tooltips and contextual help
- Accessibility features with proper ARIA labels

### 🔧 Technical Features
- TypeScript for type safety
- Mock TPC-H dataset generation for demonstration
- Dynamic AG Grid loading
- Keyboard shortcuts (Cmd/Ctrl + P to toggle shell)
- Error handling and user feedback

## Technology Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Data Grid**: AG Grid Community Edition
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React
- **Database**: DuckDB WASM (prepared for integration)
- **Browser APIs**: WebAssembly, Local Storage, Service Workers

## 🚀 Deployment & Accessibility

### Easy Deployment
Deploy anywhere with static hosting:
- **Vercel**: One-click deployment with Next.js
- **Netlify**: Static site hosting with instant deploys
- **GitHub Pages**: Free hosting for public repositories
- **Any CDN**: Serve static files from any content delivery network

### Browser Compatibility
- **Modern Browsers**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Mobile Support**: Responsive design works on tablets and phones
- **Progressive Web App**: Can be installed as a PWA for offline use
- **WebAssembly Support**: Required for DuckDB WASM integration

## Getting Started

### Prerequisites
- Node.js 18+
- npm, yarn, or pnpm

### Quick Start (In-Browser)

1. **Clone and Install**:
```bash
git clone <repository-url>
cd duckdb-shell-app
npm install
```

2. **Start Development Server**:
```bash
npm run dev
```

3. **Open in Browser**:
   - Navigate to [http://localhost:3000](http://localhost:3000)
   - Start querying SQL immediately - no database setup required!

### Alternative Package Managers

```bash
# Using Yarn
yarn install && yarn dev

# Using pnpm
pnpm install && pnpm dev
```

### Production Build

```bash
npm run build
npm run start
```

The application will be available at [http://localhost:3000](http://localhost:3000) for development or your configured production port.

## Usage

### Basic SQL Queries
Enter SQL queries in the terminal interface:
```sql
SELECT * FROM 'https://shell.duckdb.org/data/tpch/0_01/parquet/orders.parquet' LIMIT 10
```

### Browser-Specific Advantages
- **No Database Installation**: Query data directly from URLs or local files
- **Instant Results**: See query results immediately without network round-trips
- **Client-Side Processing**: All computation happens in your browser
- **Data Privacy**: Your data never leaves your device

### Shell Commands
- `.help` - Show available commands
- `.tables` - List available tables
- `.schema` - Show table schemas
- `.version` - Show version information
- `.quit` - Exit (not applicable in web interface)

### Keyboard Shortcuts
- `Enter` - Execute query
- `↑/↓` - Navigate command history
- `Cmd/Ctrl + P` - Toggle shell visibility

## Project Structure

```
duckdb-shell-app/
├── app/
│   ├── layout.tsx          # Root layout with fonts
│   ├── page.tsx            # Main shell interface
│   ├── globals.css         # Global styles and CSS variables
│   └── loading.tsx         # Loading component
├── components/
│   └── ui/
│       ├── button.tsx      # Button component
│       └── input.tsx       # Input component
├── lib/
│   └── utils.ts            # Utility functions
└── public/                 # Static assets
```

## Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Key Components

#### DuckDBShell Component
The main component (`app/page.tsx`) handles:
- SQL query execution (currently simulated)
- Shell command processing
- Result management and tab switching
- UI state management

#### DataGrid Component
Displays query results using AG Grid with:
- Column sorting and filtering
- Row pagination
- Cell editing capabilities
- Responsive column sizing

## 🏗️ Architecture

### In-Browser Architecture
This application leverages modern web technologies to bring database functionality directly to the browser:

- **WebAssembly**: DuckDB compiled to WebAssembly for client-side execution
- **Service Workers**: Potential for offline data processing and caching
- **IndexedDB**: Browser-based storage for persistent data
- **File System Access API**: Direct access to local files (future enhancement)
- **Web Workers**: Background processing for heavy queries

### Current Implementation
- Mock data generation for demonstration
- AG Grid for high-performance data visualization
- Terminal-style interface with command history
- Responsive design with accessibility features

## Future Enhancements

- [ ] Full DuckDB WASM integration for real SQL execution
- [ ] Local file system access for querying personal data files
- [ ] IndexedDB integration for persistent database storage
- [ ] Service Worker implementation for offline functionality
- [ ] Query result export (CSV, JSON, Parquet)
- [ ] Advanced SQL editor with syntax highlighting and autocomplete
- [ ] Query performance metrics and execution plans
- [ ] Dark/light theme toggle with system preference detection
- [ ] Multiple concurrent database connections
- [ ] Drag-and-drop file upload for data import

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Acknowledgments

- [DuckDB](https://duckdb.org/) - The analytical database engine powering the SQL functionality
- [AG Grid](https://www.ag-grid.com/) - High-performance data grid for browser-based data visualization
- [Next.js](https://nextjs.org/) - React framework enabling modern web application development
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework for rapid UI development
- [Radix UI](https://www.radix-ui.com/) - Accessible UI component primitives
- [WebAssembly](https://webassembly.org/) - Enabling high-performance computing in the browser
- [Medical Informatics Engineering (MIE)](https://www.mieweb.com/) - For sponsoring the development of this project
