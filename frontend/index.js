let express = require('express');
let app = express();

app.set('view engine', 'ejs');

const url = process.env.BACKEND_URL || 'http://localhost:8000/api';

const fetchData = (...args) => {
    import('node-fetch').then(({ default: fetch }) =>fetch(...args));
}

app.get('/', function(req, res){
    res.render('home.ejs');
});

app.get('/api', async function(req, res){
    const options = {
        method: 'GET',
    };

    await fetch(url, options)
            .then(response => response.json())
            .then(json => console.log(json))
            .catch(err => console.error('error:' + err));
        try {
        const response = await fetch(url, options);
        const data = await response.json();
        res.render('index.ejs', data);
        } catch(err){
        console.error('error:' + err);
        res.status(500).send('Error fetching data');
        }

});

app.listen(3000, function(){
    console.log('Server is running on http://localhost:8000/api');
});