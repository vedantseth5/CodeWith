import React, { useState, useRef, useEffect } from "react";

function Console({ output, error, isRunning, onInput }) {
  const [currentInput, setCurrentInput] = useState('');
  const [terminalLines, setTerminalLines] = useState([]);
  const [waitingForInput, setWaitingForInput] = useState(false);
  const consoleEndRef = useRef(null);
  const inputRef = useRef(null);

  
  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [terminalLines]);

  
  useEffect(() => {
    if (output || error) {
      console.log(' Console received:', { output, error });
      
      if (error && error.trim()) {
        
        setTerminalLines(prev => [...prev, {
          type: 'error',
          content: error.trim(),
          timestamp: Date.now()
        }]);
      } else if (output && output.trim()) {
        
        setTerminalLines(prev => [...prev, {
          type: 'output', 
          content: output.trim(),
          timestamp: Date.now()
        }]);
        
        
        if (output.includes(':') || output.includes('?') || output.toLowerCase().includes('enter')) {
          setWaitingForInput(true);
        }
      }
    }
  }, [output, error]);

  
  useEffect(() => {
    if (waitingForInput && !isRunning && inputRef.current) {
      inputRef.current.focus();
    }
  }, [waitingForInput, isRunning]);

  const handleInputSubmit = (e) => {
    e.preventDefault();
    if (currentInput.trim()) {
      
      setTerminalLines(prev => [...prev, {
        type: 'input',
        content: currentInput.trim(),
        timestamp: Date.now()
      }]);

      
      if (onInput) {
        onInput(currentInput.trim());
      }

      
      setCurrentInput('');
      setWaitingForInput(false);
    }
  };

  const clearConsole = () => {
    setTerminalLines([]);
    setWaitingForInput(false);
  };

  const handleConsoleClick = () => {
    if (inputRef.current && !isRunning) {
      inputRef.current.focus();
    }
  };

  const handleKeyDown = (e) => {
    
    if (e.ctrlKey && e.key === 'c') {
      e.preventDefault();
      setCurrentInput('');
    }
  };

  return (
    <div className="h-100 d-flex flex-column">
      {}
      <div className="d-flex justify-content-between align-items-center px-3 py-2" 
           style={{ backgroundColor: "
        <div className="d-flex align-items-center">
          <div className="d-flex me-3">
            <div className="rounded-circle me-1" style={{ width: "12px", height: "12px", backgroundColor: "
            <div className="rounded-circle me-1" style={{ width: "12px", height: "12px", backgroundColor: "
            <div className="rounded-circle" style={{ width: "12px", height: "12px", backgroundColor: "
          </div>
          <span className="text-light fw-bold">Console</span>
          {isRunning && (
            <div className="ms-3 d-flex align-items-center">
              <div className="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
              <small className="text-warning">Running...</small>
            </div>
          )}
          {waitingForInput && !isRunning && (
            <small className="text-info ms-3">Waiting for input...</small>
          )}
        </div>
        <button 
          className="btn btn-sm btn-outline-secondary"
          onClick={clearConsole}
          title="Clear Console"
          style={{ fontSize: "12px" }}
        >
          Clear
        </button>
      </div>

      {}
      <div 
        className="flex-grow-1 p-3 overflow-auto position-relative"
        style={{
          backgroundColor: "
          fontFamily: "JetBrains Mono, Consolas, 'Courier New', monospace",
          fontSize: "14px",
          color: "
          cursor: "text",
          lineHeight: "1.5"
        }}
        onClick={handleConsoleClick}
      >
        {}
        {terminalLines.length === 0 && !isRunning && (
          <div style={{ color: "
            <div>CodeWith C++ Terminal</div>
            <div className="mt-1">Click "Run Code" to execute your program...</div>
          </div>
        )}

        {}
        {terminalLines.map((line, index) => (
          <div key={`${line.timestamp}-${index}`} className="mb-1">
            {line.type === 'input' && (
              <div style={{ color: "
                <span style={{ color: "
                <span>{line.content}</span>
              </div>
            )}
            {line.type === 'output' && (
              <div style={{ color: "
                <pre style={{ 
                  margin: 0, 
                  whiteSpace: "pre-wrap", 
                  fontFamily: "inherit",
                  background: "none",
                  border: "none",
                  padding: 0,
                  color: "inherit"
                }}>
                  {line.content}
                </pre>
              </div>
            )}
            {line.type === 'error' && (
              <div style={{ color: "
                <pre style={{ 
                  margin: 0, 
                  whiteSpace: "pre-wrap", 
                  fontFamily: "inherit",
                  background: "none",
                  border: "none", 
                  padding: 0,
                  color: "inherit"
                }}>
                  {line.content}
                </pre>
              </div>
            )}
          </div>
        ))}

        {}
        {(!isRunning && (waitingForInput || terminalLines.length > 0)) && (
          <div className="d-flex align-items-center">
            <span style={{ color: "
            <form onSubmit={handleInputSubmit} className="flex-grow-1">
              <input
                ref={inputRef}
                type="text"
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="bg-transparent text-light border-0 w-100"
                style={{
                  fontFamily: "inherit",
                  fontSize: "inherit",
                  outline: "none",
                  color: "
                }}
                placeholder=""
                autoComplete="off"
                spellCheck="false"
              />
            </form>
          </div>
        )}

        {}
        {isRunning && (
          <div className="d-flex align-items-center" style={{ color: "
            <div className="spinner-border spinner-border-sm me-2" role="status"></div>
            <span>Executing C++ program...</span>
          </div>
        )}

        {}
        <div ref={consoleEndRef} />
      </div>
    </div>
  );
}

export default Console;