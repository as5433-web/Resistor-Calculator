const express = require('express');
const path = require('node:path');

const app = express();

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello from the server' });
});

app.listen(3000, () => {
  console.log('Resistor Calculator running at http://localhost:3000');
});
