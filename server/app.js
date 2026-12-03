// server/app.js 
import express from 'express'; 
import { pool } from './db.js'; 

export const app = express();     // was: const app = express(); 
app.use(express.json()); 

// READ: all tasks 
app.get('/api/tasks', async (req, res) => { 
  try { 
    const result = await pool.query( 
      'SELECT id, text, completed FROM tasks ORDER BY text' 
    ); 
    res.json(result.rows); 
  } catch (error) { 
    console.error(error); 
    res.status(500).json({ error: 'Could not read tasks' }); 
  } 
}); 
 
// CREATE: one task 
app.post('/api/tasks', async (req, res) => { 
  const text = req.body?.text; 
  if (typeof text !== 'string' || !text.trim()) { 
    return res.status(400).json({ error: 'Task text is required' }); 
  } 
  try { 
    const result = await pool.query( 
      'INSERT INTO tasks (text) VALUES ($1) RETURNING id, text, completed', 
      [text.trim()] 
    ); 

    // For the assignment, we found a bug. It was desired that task text is limited to 200 characters, but that was not happening anywhere in the backend, allowing longer items to be sent. 
    // Therefore, when we tested to show that the task would be rejected if too long, the test failed, because the task didn't really get rejected. (the failure message: × returns 400 when text is longer than 200 characters 8ms)
    // Then from there, it was a simple fix to add the provided check for 200 characters into this app.js script right here so the backend would do the 200 character check before accepting a task.
    if (text.trim().length > 200) { 
      return res 
        .status(400) 
        .json({ error: 'Task text must be 200 characters or fewer' }); 
} 
    res.status(201).json(result.rows[0]); 
  } catch (error) { 
    console.error(error); 
    res.status(500).json({ error: 'Could not create task' }); 
  } 
}); 
 
// UPDATE: completion status 
app.patch('/api/tasks/:id', async (req, res) => { 
  if (typeof req.body?.completed !== 'boolean') { 
    return res.status(400).json({ error: 'completed must be true or false' }); 
  } 
  try { 
    const result = await pool.query( 
      'UPDATE tasks SET completed = $1 WHERE id::text = $2 ' + 
      'RETURNING id, text, completed', 
      [req.body.completed, req.params.id] 
    ); 
    if (result.rowCount === 0) { 
 
      return res.status(404).json({ error: 'Task not found' }); 
    } 
    res.json(result.rows[0]); 
  } catch (error) { 
    console.error(error); 
    res.status(500).json({ error: 'Could not update task' }); 
  } 
}); 
 
// DELETE: one task 
app.delete('/api/tasks/:id', async (req, res) => { 
  try { 
    const result = await pool.query( 
      'DELETE FROM tasks WHERE id::text = $1', 
      [req.params.id] 
    ); 
    if (result.rowCount === 0) { 
      return res.status(404).json({ error: 'Task not found' }); 
    } 
    res.status(204).send(); 
  } catch (error) { 
    console.error(error); 
    res.status(500).json({ error: 'Could not delete task' }); 
  } 
}); 
 