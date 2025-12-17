
import { useState, useCallback } from 'react';
import { parseFormula, extractDependencies } from '../utils/formulaParser';

const ROWS = 10;
const COLS = 10; // A-J

const generateGrid = () => {
  const cells = {};
  for (let r = 1; r <= ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const id = `${String.fromCharCode(65 + c)}${r}`;
      cells[id] = { raw: '', value: '', error: null };
    }
  }
  return cells;
};

export const useSpreadsheet = () => {
  const [cells, setCells] = useState(generateGrid());

  const getCellValue = (id, currentCells) => {
    const cell = currentCells[id];
    if (!cell) return 0; // Treat empty/unknown cells as 0
    if (cell.error) throw new Error(cell.error);
    return cell.value === '' ? 0 : cell.value;
  };

  // Topological sort or recursive update to handle dependencies
  const updateCell = (id, rawInput) => {
    setCells(prevCells => {
      const newCells = { ...prevCells };
      
      // 1. Update the target cell's raw value
      newCells[id] = { ...newCells[id], raw: rawInput, error: null };

      // 2. Build dependency graph for recalculation
      // We need to find all cells that might be affected. 
      // For simplicity in this constraint, we can re-evaluate everything 
      // or do a graph traversal. Given 100 cells, re-evaluating a dependency chain is fast.
      // But to be robust, let's detect cycles first.

      const graph = buildDependencyGraph(newCells);
      const cycles = detectCycles(graph);
      
      if (cycles.has(id)) {
         newCells[id].error = "#CIRCULAR";
         newCells[id].value = "#CIRCULAR";
         return newCells;
      }

      // 3. Recalculate values in topological order or just cascade updates
      // A simple approach: 
      // - Identify all cells that need update (descendants of id)
      // - Or, just re-evaluate all cells that have formulas? 
      // Optimization: Only re-evaluate cells that depend on 'id' (transitively).
      
      const sortedIds = topologicalSort(graph);
      
      // We need to re-evaluate everything in the sorted order to ensure correctness
      // Start with the cells that have no dependencies or whose dependencies are stable.
      // Actually, we just need to re-evaluate the cells in 'sortedIds' order.
      
      for (const cellId of sortedIds) {
        const cell = newCells[cellId];
        if (cell.raw.startsWith('=')) {
          try {
             // Check for cycles again specifically for this cell if needed, 
             // but topological sort should handle order.
             // If a cycle exists involving this cell, it should have been caught or we skip it.
             if (cycles.has(cellId)) {
                cell.error = "#CIRCULAR";
                cell.value = "#CIRCULAR";
                continue;
             }

             const val = parseFormula(cell.raw, (refId) => {
                // We must read from 'newCells' which contains the latest updates so far in this loop
                const refCell = newCells[refId];
                if (!refCell) return 0;
                if (refCell.error) throw new Error(refCell.error);
                const v = refCell.value;
                return v === '' ? 0 : v;
             });
             cell.value = val;
             cell.error = null;
          } catch (err) {
             cell.error = err.message;
             cell.value = err.message;
          }
        } else {
           // It's a direct value, try to parse as number if possible
           const num = parseFloat(cell.raw);
           cell.value = isNaN(num) ? cell.raw : num;
           cell.error = null;
        }
      }

      return newCells;
    });
  };

  return {
    cells,
    updateCell
  };
};

// --- Helpers ---

const buildDependencyGraph = (cells) => {
  const graph = {};
  Object.keys(cells).forEach(id => {
    graph[id] = extractDependencies(cells[id].raw);
  });
  return graph;
};

const detectCycles = (graph) => {
  const visited = new Set();
  const recursionStack = new Set();
  const cycles = new Set();

  const visit = (node) => {
    if (recursionStack.has(node)) {
      cycles.add(node);
      return true;
    }
    if (visited.has(node)) return false;

    visited.add(node);
    recursionStack.add(node);

    const neighbors = graph[node] || [];
    for (const neighbor of neighbors) {
      if (visit(neighbor)) {
        cycles.add(node); // Mark this node as part of a cycle path
        // Don't return immediately, find all cycles? 
        // For now, just marking is enough.
      }
    }

    recursionStack.delete(node);
    return cycles.has(node);
  };

  Object.keys(graph).forEach(node => {
    visit(node);
  });

  return cycles;
};

const topologicalSort = (graph) => {
  // Kahn's algorithm or DFS based. 
  // Since we might have cycles, standard topo sort might fail.
  // We want an evaluation order. 
  // Nodes with 0 dependencies go first.
  
  const visited = new Set();
  const stack = [];
  
  const visit = (node) => {
    if (visited.has(node)) return;
    visited.add(node);
    
    const neighbors = graph[node] || [];
    neighbors.forEach(visit);
    
    stack.push(node);
  };
  
  Object.keys(graph).forEach(visit);
  
  // The stack now has nodes such that dependencies come AFTER the node (if we pushed after visiting children).
  // Wait, in DFS post-order (push after children), the children (dependencies) are at the bottom of the stack?
  // Let's trace: 
  // A depends on B. Visit A -> Visit B -> Push B -> Push A.
  // Stack: [B, A]. 
  // We want to evaluate B first. So we read from start of stack? No, we pop from stack?
  // If Stack is [B, A], popping gives A. We want B.
  // So the order is Stack.
  
  return stack; 
};
