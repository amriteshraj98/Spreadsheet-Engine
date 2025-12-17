
import React from 'react';
import Cell from './Cell';
import { useSpreadsheet } from '../hooks/useSpreadsheet';

const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
const ROWS = Array.from({ length: 10 }, (_, i) => i + 1);

const Grid = () => {
  const { cells, updateCell } = useSpreadsheet();

  return (
    <div className="spreadsheet-container">
      <div className="grid-header">
        <div className="header-cell corner"></div>
        {COLS.map(col => (
          <div key={col} className="header-cell">{col}</div>
        ))}
      </div>
      {ROWS.map(row => (
        <div key={row} className="grid-row">
          <div className="header-cell row-header">{row}</div>
          {COLS.map(col => {
            const id = `${col}${row}`;
            return (
              <Cell 
                key={id} 
                id={id} 
                data={cells[id]} 
                onChange={updateCell} 
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default Grid;
