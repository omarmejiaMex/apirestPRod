import express from 'express'
import config from './config'
import cors from 'cors';

import empleadosRoutes from './routes/empleados.routes'

const app = express()

app.use(cors());
//settings
app.set('port', config.port)

// set the view engine to ejs
app.set('view engine', 'ejs');



//middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: false }))

app.use(empleadosRoutes)

// index page
app.get('/', function (req, res) {
    res.render('pages/index');
});

export default app