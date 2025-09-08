"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { X, Database, Play } from "lucide-react"

declare global {
  interface Window {
    agGrid: any
  }
}

interface QueryResult {
  id: string
  query: string
  data: any[]
  columns: string[]
  timestamp: Date
}

interface ShellHistoryEntry {
  id: string
  command: string
  output: string
  timestamp: Date
  type: "command" | "result" | "error"
}

interface DataGridProps {
  data: any[]
  columns: string[]
}

function parseSQL(query: string) {
  const normalizedQuery = query.trim().toLowerCase()

  // Extract LIMIT
  const limitMatch = normalizedQuery.match(/limit\s+(\d+)/i)
  const limit = limitMatch ? Number.parseInt(limitMatch[1]) : null

  // Extract OFFSET
  const offsetMatch = normalizedQuery.match(/offset\s+(\d+)/i)
  const offset = offsetMatch ? Number.parseInt(offsetMatch[1]) : 0

  // Check if it's a SELECT query
  const isSelect = normalizedQuery.startsWith("select")

  // Extract table/file reference
  const fromMatch = normalizedQuery.match(/from\s+['"`]([^'"`]+)['"`]/i)
  const tableName = fromMatch ? fromMatch[1] : null

  return {
    isSelect,
    limit,
    offset,
    tableName,
    originalQuery: query,
  }
}

async function executeSmartQuery(sqlQuery: string): Promise<{ data: any[]; columns: string[] }> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 800))

  const parsed = parseSQL(sqlQuery)

  // Generate realistic TPC-H orders data
  const generateOrdersData = (count: number, startOffset = 0) => {
    const data = []
    for (let i = 0; i < count; i++) {
      const orderKey = startOffset + i + 1
      data.push({
        o_orderkey: orderKey,
        o_custkey: Math.floor(Math.random() * 1500) + 1,
        o_orderstatus: ["O", "F", "P"][Math.floor(Math.random() * 3)],
        o_totalprice: Math.round((Math.random() * 500000 + 1000) * 100) / 100,
        o_orderdate: new Date(
          1992 + Math.floor(Math.random() * 8),
          Math.floor(Math.random() * 12),
          Math.floor(Math.random() * 28) + 1,
        )
          .toISOString()
          .split("T")[0],
        o_orderpriority: ["1-URGENT", "2-HIGH", "3-MEDIUM", "4-NOT SPECIFIED", "5-LOW"][Math.floor(Math.random() * 5)],
        o_clerk: `Clerk#${String(Math.floor(Math.random() * 1000)).padStart(9, "0")}`,
        o_shippriority: Math.floor(Math.random() * 2),
        o_comment: [
          "nstructions sleep furiously among",
          "foxes. pending accounts at the pending, silent asymptot",
          "sly final accounts boost. carefully regular ideas cajole carefully",
          "sits. slyly regular warthogs cajole",
          "quickly. bold deposits sleep slyly. packages use slyly",
        ][Math.floor(Math.random() * 5)],
      })
    }
    return data
  }

  // Determine how much data to generate based on LIMIT
  let dataCount = parsed.limit || 100 // Default to 100 if no limit
  if (dataCount > 1000) dataCount = 1000 // Cap at 1000 for performance

  const fullData = generateOrdersData(dataCount + (parsed.offset || 0), parsed.offset || 0)
  const columns = Object.keys(fullData[0] || {})

  // Apply OFFSET and LIMIT
  let resultData = fullData
  if (parsed.offset) {
    resultData = resultData.slice(parsed.offset)
  }
  if (parsed.limit) {
    resultData = resultData.slice(0, parsed.limit)
  }

  console.log(`[v0] Generated ${resultData.length} rows for query with LIMIT ${parsed.limit}, OFFSET ${parsed.offset}`)

  return { data: resultData, columns }
}

function DataGrid({ data, columns }: DataGridProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const [gridApi, setGridApi] = useState<any>(null)

  useEffect(() => {
    if (!gridRef.current || !window.agGrid || !data.length) return

    // Create column definitions for AG Grid
    const columnDefs = columns.map((column) => ({
      field: column,
      headerName: column.toUpperCase(),
      sortable: true,
      filter: true,
      resizable: true,
      editable: true,
      cellEditor: "agTextCellEditor",
    }))

    // Add row selection column
    columnDefs.unshift({
      field: "select",
      headerName: "",
      checkboxSelection: true,
      headerCheckboxSelection: true,
      width: 50,
      pinned: "left",
      sortable: false,
      filter: false,
      resizable: false,
      editable: false,
    })

    const gridOptions = {
      columnDefs,
      rowData: data,
      defaultColDef: {
        flex: 1,
        minWidth: 100,
        sortable: true,
        filter: true,
        resizable: true,
        editable: true,
      },
      rowSelection: "multiple",
      pagination: true,
      paginationPageSize: 50,
      paginationPageSizeSelector: [25, 50, 100, 500],
      animateRows: true,
      onGridReady: (params: any) => {
        setGridApi(params.api)
        params.api.sizeColumnsToFit()
      },
      onFirstDataRendered: (params: any) => {
        params.api.sizeColumnsToFit()
      },
    }

    // Create the grid
    const grid = window.agGrid.createGrid(gridRef.current, gridOptions)

    return () => {
      if (grid) {
        grid.destroy()
      }
    }
  }, [data, columns])

  return (
    <div className="flex flex-col h-full bg-white">
      <div ref={gridRef} className="ag-theme-alpine flex-1" style={{ width: "100%", height: "100%" }} />
    </div>
  )
}

function handleShellCommand(command: string): string {
  const cmd = command.toLowerCase().trim()

  switch (cmd) {
    case ".help":
      return `Available commands:
.help                 Show this help message
.tables               List available tables
.schema               Show table schemas
.quit                 Exit (not applicable in web interface)
.version              Show DuckDB version
.mode                 Set output mode

SQL commands:
SELECT * FROM table   Query data
DESCRIBE table        Show table structure
SHOW TABLES          List all tables`

    case ".tables":
      return `Available sample tables:
orders.parquet       - TPC-H orders table
customer.parquet     - TPC-H customer table  
lineitem.parquet     - TPC-H lineitem table
nation.parquet       - TPC-H nation table
region.parquet       - TPC-H region table
part.parquet         - TPC-H part table
partsupp.parquet     - TPC-H partsupp table
supplier.parquet     - TPC-H supplier table`

    case ".schema":
      return `Schema for orders table:
o_orderkey      INTEGER
o_custkey       INTEGER  
o_orderstatus   VARCHAR
o_totalprice    DECIMAL(15,2)
o_orderdate     DATE
o_orderpriority VARCHAR
o_clerk         VARCHAR
o_shippriority  INTEGER
o_comment       VARCHAR`

    case ".version":
      return "DuckDB Shell (Web Interface) v1.0.0 - SQL Parser Mode"

    case ".mode":
      return "Current output mode: table (fixed in web interface)"

    case ".quit":
      return "Cannot quit in web interface. Close the browser tab to exit."

    default:
      if (cmd.startsWith(".")) {
        return `Unknown command: ${command}. Type .help for available commands.`
      }
      return null // Not a shell command
  }
}

function Tooltip({ children, content }: { children: React.ReactNode; content: string }) {
  const [isVisible, setIsVisible] = useState(false)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const tooltipRef = useRef<HTMLDivElement>(null)

  const handleMouseEnter = (e: React.MouseEvent) => {
    setIsVisible(true)
    setPosition({ x: e.clientX, y: e.clientY })
  }

  const handleMouseLeave = () => {
    setIsVisible(false)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    setPosition({ x: e.clientX, y: e.clientY })
  }

  return (
    <>
      <div
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseMove={handleMouseMove}
        className="cursor-help"
      >
        {children}
      </div>
      {isVisible && (
        <div
          ref={tooltipRef}
          className="fixed z-50 bg-slate-800 text-white text-xs p-3 rounded-md shadow-lg border border-slate-600 max-w-md whitespace-pre-wrap"
          style={{
            left: position.x + 10,
            top: position.y - 10,
            transform: "translateY(-100%)",
          }}
        >
          {content}
        </div>
      )}
    </>
  )
}

export default function DuckDBShell() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<QueryResult[]>([])
  const [isExecuting, setIsExecuting] = useState(false)
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [activeTab, setActiveTab] = useState<string | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)
  const [shellHistory, setShellHistory] = useState<ShellHistoryEntry[]>([])
  const [terminalHeight, setTerminalHeight] = useState(300)
  const [isResizing, setIsResizing] = useState(false)
  const [isShellVisible, setIsShellVisible] = useState(true)
  const inputRef = useRef<HTMLInputElement>(null)
  const shellHistoryRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "p") {
        e.preventDefault()
        setIsShellVisible((prev) => {
          const newVisibility = !prev
          if (newVisibility) {
            setTimeout(() => {
              inputRef.current?.focus()
            }, 0)
          }
          return newVisibility
        })
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  useEffect(() => {
    const loadAGGrid = () => {
      if (window.agGrid) {
        console.log("[v0] AG Grid already loaded")
        return Promise.resolve()
      }

      return new Promise((resolve, reject) => {
        const script = document.createElement("script")
        script.src = "https://cdn.jsdelivr.net/npm/ag-grid-community@34.1.2/dist/ag-grid-community.min.js"
        script.onload = () => {
          console.log("[v0] AG Grid loaded successfully")
          resolve(true)
        }
        script.onerror = () => {
          console.error("[v0] Failed to load AG Grid")
          reject(new Error("Failed to load AG Grid"))
        }
        document.head.appendChild(script)
      })
    }

    const initializeApp = async () => {
      try {
        await loadAGGrid()
        console.log("[v0] Initializing DuckDB Shell with AG Grid...")
        setIsInitialized(true)

        // Added welcome message to shell history
        setShellHistory([
          {
            id: "welcome",
            command: "",
            output:
              "DuckDB Shell (Web Interface) - Ready with AG Grid\nType .help for available commands or enter SQL queries.",
            timestamp: new Date(),
            type: "result",
          },
        ])

        // Set and execute sample query
        const sampleQuery = "SELECT * FROM 'https://shell.duckdb.org/data/tpch/0_01/parquet/orders.parquet' LIMIT 2"
        setQuery(sampleQuery)

        // Execute sample query after short delay
        setTimeout(() => {
          executeQueryWithSQL(sampleQuery)
        }, 500)
      } catch (error) {
        console.error("[v0] Failed to initialize:", error)
        setShellHistory([
          {
            id: "error",
            command: "",
            output: "Failed to load AG Grid. Please refresh the page.",
            timestamp: new Date(),
            type: "error",
          },
        ])
      }
    }

    initializeApp()
  }, [])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return

      const newHeight = e.clientY - 120 // Adjust for header height
      const minHeight = 150
      const maxHeight = window.innerHeight - 300

      setTerminalHeight(Math.min(Math.max(newHeight, minHeight), maxHeight))
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isResizing])

  const scrollShellToBottom = () => {
    setTimeout(() => {
      if (shellHistoryRef.current) {
        shellHistoryRef.current.scrollTop = shellHistoryRef.current.scrollHeight
      }
    }, 100)
  }

  const executeQueryWithSQL = async (sqlQuery: string) => {
    console.log("[v0] Executing query:", sqlQuery)

    // Added command to shell history
    const commandEntry: ShellHistoryEntry = {
      id: `cmd-${Date.now()}`,
      command: sqlQuery,
      output: "",
      timestamp: new Date(),
      type: "command",
    }
    setShellHistory((prev) => [...prev, commandEntry])
    scrollShellToBottom()

    const shellCommandResult = handleShellCommand(sqlQuery)
    if (shellCommandResult !== null) {
      const resultEntry: ShellHistoryEntry = {
        id: `result-${Date.now()}`,
        command: "",
        output: shellCommandResult,
        timestamp: new Date(),
        type: "result",
      }
      setShellHistory((prev) => [...prev, resultEntry])
      setCommandHistory((prev) => [...prev, sqlQuery])
      setQuery("")
      setHistoryIndex(-1)
      scrollShellToBottom()
      return
    }

    try {
      const result = await executeSmartQuery(sqlQuery)
      console.log("[v0] Query executed successfully, rows:", result.data.length)

      // Added success message to shell history
      const successEntry: ShellHistoryEntry = {
        id: `success-${Date.now()}`,
        command: "",
        output: `Query executed successfully. ${result.data.length} rows returned. Results displayed in grid tab.`,
        timestamp: new Date(),
        type: "result",
      }
      setShellHistory((prev) => [...prev, successEntry])

      const newResult: QueryResult = {
        id: Date.now().toString(),
        query: sqlQuery,
        data: result.data,
        columns: result.columns,
        timestamp: new Date(),
      }

      setResults((prev) => [...prev, newResult])
      setActiveTab(newResult.id)
      setCommandHistory((prev) => [...prev, sqlQuery])
      setQuery("")
      setHistoryIndex(-1)
      scrollShellToBottom()
    } catch (error) {
      console.error("[v0] Query execution failed:", error)

      // Added error message to shell history
      const errorEntry: ShellHistoryEntry = {
        id: `error-${Date.now()}`,
        command: "",
        output: `Error: ${String(error)}`,
        timestamp: new Date(),
        type: "error",
      }
      setShellHistory((prev) => [...prev, errorEntry])
      scrollShellToBottom()

      // Show error in results
      const errorResult: QueryResult = {
        id: Date.now().toString(),
        query: sqlQuery,
        data: [{ error: String(error) }],
        columns: ["error"],
        timestamp: new Date(),
      }
      setResults((prev) => [...prev, errorResult])
      setActiveTab(errorResult.id)
    }
  }

  const executeQuery = async () => {
    if (!query.trim()) return

    setIsExecuting(true)
    try {
      await executeQueryWithSQL(query.trim())
    } finally {
      setIsExecuting(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      executeQuery()
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      if (commandHistory.length > 0) {
        const newIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1)
        setHistoryIndex(newIndex)
        setQuery(commandHistory[newIndex])
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1
        if (newIndex >= commandHistory.length) {
          setHistoryIndex(-1)
          setQuery("")
        } else {
          setHistoryIndex(newIndex)
          setQuery(commandHistory[newIndex])
        }
      }
    }
  }

  const closeResult = (id: string) => {
    setResults((prev) => prev.filter((result) => result.id !== id))
    if (activeTab === id) {
      const remainingResults = results.filter((result) => result.id !== id)
      setActiveTab(remainingResults.length > 0 ? remainingResults[remainingResults.length - 1].id : null)
    }
  }

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleResizeStart = (e: React.MouseEvent) => {
    setIsResizing(true)
    e.preventDefault()
  }

  return (
    <main className="h-screen bg-background flex flex-col overflow-hidden">
      <div className="flex-1 flex flex-col">
        {/* Header - fixed height */}
        <header className="flex-shrink-0 flex items-center gap-3 p-4 border-b">
          <Database className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold text-foreground">DuckDB Shell</h1>
          <div className="text-sm text-muted-foreground">{isInitialized ? "Ready" : "Initializing..."}</div>
        </header>

        {/* Terminal Shell */}
        {isShellVisible && (
          <>
            <section
              className="flex-shrink-0 bg-slate-900 border-b border-slate-700 flex flex-col"
              style={{ height: `${terminalHeight}px` }}
              aria-label="SQL Terminal Shell"
            >
              <section
                ref={shellHistoryRef}
                className="flex-1 overflow-y-auto p-3 font-mono text-sm"
                aria-label="Command History"
              >
                {shellHistory.map((entry) => (
                  <article key={entry.id} className="mb-2">
                    {entry.command && (
                      <section className="flex items-start gap-2">
                        <span className="text-green-400 flex-shrink-0">duckdb&gt;</span>
                        <span className="text-white break-all flex-1">{entry.command}</span>
                        <time className="text-gray-500 text-xs flex-shrink-0 ml-2">
                          {entry.timestamp.toLocaleTimeString()}
                        </time>
                      </section>
                    )}
                    {entry.output && (
                      <section
                        className={`ml-6 whitespace-pre-wrap ${
                          entry.type === "error"
                            ? "text-red-400"
                            : entry.type === "result"
                              ? "text-blue-300"
                              : "text-gray-300"
                        }`}
                        role={entry.type === "error" ? "alert" : "log"}
                        aria-live={entry.type === "error" ? "assertive" : "polite"}
                      >
                        {entry.output}
                      </section>
                    )}
                  </article>
                ))}
              </section>

              <section className="flex-shrink-0 p-3 border-t border-slate-700" aria-label="SQL Input">
                <form
                  className="flex items-center gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    executeQuery()
                  }}
                >
                  <label htmlFor="sql-input" className="text-green-400 font-mono text-sm flex-shrink-0">
                    duckdb&gt;
                  </label>
                  <Input
                    id="sql-input"
                    ref={inputRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Enter SQL query or .help for commands"
                    className="flex-1 bg-transparent border-none text-white font-mono text-sm focus:ring-0 focus:outline-none h-8"
                    disabled={isExecuting || !isInitialized}
                    aria-label="SQL Query Input"
                    aria-describedby="sql-input-help"
                    aria-expanded={isShellVisible}
                    role="textbox"
                    aria-autocomplete="list"
                  />
                  <span id="sql-input-help" className="sr-only">
                    Enter SQL queries or shell commands. Use arrow keys to navigate command history. Press Enter to
                    execute.
                  </span>
                  <Button
                    type="submit"
                    onClick={executeQuery}
                    disabled={isExecuting || !query.trim() || !isInitialized}
                    size="sm"
                    className="bg-primary hover:bg-primary/90 h-8"
                    aria-label={isExecuting ? "Executing query" : "Execute SQL query"}
                  >
                    {isExecuting ? (
                      <div className="animate-spin h-3 w-3 border-2 border-white border-t-transparent rounded-full" />
                    ) : (
                      <Play className="h-3 w-3" />
                    )}
                  </Button>
                </form>
              </section>
            </section>

            <section
              className={`h-1 bg-border hover:bg-primary/50 cursor-row-resize transition-colors ${
                isResizing ? "bg-primary" : ""
              }`}
              onMouseDown={handleResizeStart}
              role="separator"
              aria-label="Resize terminal height"
              aria-orientation="horizontal"
            />
          </>
        )}

        {/* Results Area - takes remaining space */}
        {results.length > 0 ? (
          <>
            <nav
              className="flex-shrink-0 flex items-center gap-1 p-2 border-b bg-muted/30 overflow-x-auto"
              aria-label="Query Results Tabs"
            >
              {results.map((result) => (
                <button
                  key={result.id}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                    activeTab === result.id
                      ? "bg-background text-foreground border"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                  onClick={() => setActiveTab(result.id)}
                  role="tab"
                  aria-selected={activeTab === result.id}
                  aria-controls={`tabpanel-${result.id}`}
                >
                  <span className="text-xs font-mono">Query {results.findIndex((r) => r.id === result.id) + 1}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      closeResult(result.id)
                    }}
                    className="h-4 w-4 p-0 hover:bg-destructive/20"
                    aria-label={`Close Query ${results.findIndex((r) => r.id === result.id) + 1} tab`}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </button>
              ))}
            </nav>

            <section className="flex-1 overflow-hidden" role="tabpanel">
              {results
                .filter((result) => result.id === activeTab)
                .map((result) => (
                  <article key={result.id} className="h-full flex flex-col" id={`tabpanel-${result.id}`}>
                    <Tooltip
                      content={`Query: ${result.query}\n\nExecuted: ${result.timestamp.toLocaleString()}\nTotal Rows: ${result.data.length}\nColumns: ${result.columns.join(", ")}`}
                    >
                      <header className="flex-shrink-0 px-3 py-1 border-b bg-muted/20">
                        <section className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="font-mono truncate max-w-md">
                            {result.query.length > 50 ? `${result.query.substring(0, 50)}...` : result.query}
                          </span>
                          <span className="text-muted-foreground/70">•</span>
                          <time className="whitespace-nowrap">{result.timestamp.toLocaleTimeString()}</time>
                          <span className="text-muted-foreground/70">•</span>
                          <span className="whitespace-nowrap">{result.data.length} rows</span>
                        </section>
                      </header>
                    </Tooltip>
                    <section className="flex-1 overflow-hidden" aria-label="Query Results Data Grid">
                      <DataGrid data={result.data} columns={result.columns} />
                    </section>
                  </article>
                ))}
            </section>
          </>
        ) : (
          <section className="flex-1 flex items-center justify-center" aria-label="No Results">
            <article className="text-center">
              <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {!isInitialized ? "Initializing..." : "No Query Results"}
              </h3>
              <p className="text-muted-foreground">
                {!isInitialized
                  ? "Setting up SQL parser..."
                  : "Enter a SQL query in the shell above to see results displayed here."}
              </p>
            </article>
          </section>
        )}
      </div>
    </main>
  )
}
