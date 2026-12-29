const express = require('express');
const app = express();

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: false }));

const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000/api';

app.get('/', (req, res) => {
    res.render('home.ejs', { message: null });
});

app.get('/api', async (req, res) => {
    try {
        const response = await fetch(backendUrl);
        const result = await response.json();
        res.status(response.status).json(result);
    } catch (error) {
        console.error('Could not reach backend:', error);
        res.status(502).json({ error: 'Could not connect to the backend.' });
    }
});

app.post('/submit', async (req, res) => {
    try {
        const response = await fetch(backendUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: req.body.name, password: req.body.password }),
        });
        const result = await response.json();
        const message = response.ok ? 'Your details were saved.' : (result.error || 'Could not save your details.');
        res.status(response.ok ? 200 : response.status).render('home.ejs', { message });
    } catch (error) {
        console.error('Could not reach backend:', error);
        res.status(502).render('home.ejs', { message: 'Could not connect to the backend.' });
    }
});

app.listen(3000, () => {
    console.log('Frontend is running on http://localhost:3000');
});
