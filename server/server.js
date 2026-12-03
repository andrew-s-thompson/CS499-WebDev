import express from 'express'; 
import { pool } from './db.js'; 
 
const PORT = 3001;  

// Check the connection before accepting requests. 
try { 
  await pool.query('SELECT 1'); 
  app.listen(PORT, () => { 
    console.log(`API running at http://localhost:${PORT}`); 
  }); 
} catch (error) { 
  console.error('Database connection failed:', error.message); 
  process.exitCode = 1; 
  await pool.end(); 
}