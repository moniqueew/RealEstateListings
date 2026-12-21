import express from 'express'

const app = express();

app.set('view engine', 'ejs');

app.use(express.urlencoded({extended: false}));
app.use(express.json());
app.use(express.static('public', {index: false}));

app.get('/', (req, res) =>{
    res.send('Real Estate Listings - Express is working');
});

export default app;