import express from 'express';
import dotenv from 'dotenv'; // dotenv'i import et
import todoRoutes from './routes/todo.route.js';
import { connectDB } from './config/db.js';
import cors from 'cors';
import path from 'path';

// .env dosyasını ilk satırlarda yükle
dotenv.config();

const PORT = process.env.PORT || 5000;
const app = express();

// Middleware'ler
app.use(express.json());
app.use(cors());

// Veritabanı bağlantısını API rotalarından önce kur
connectDB();

// API rotaları
app.use('/api/todos', todoRoutes);

const __dirname = path.resolve();

/*if(process.env.NODE_ENV === "production") {
    app.use(express.static(path.join(__dirname, "/Front-End/dist")));
    app.get("*", (req, res) => {
        res.sendFile(path.resolve(__dirname,
            "Front-End", "dist", "index.html"));
    });
}*/

app.listen(PORT, () => {
    console.log(`Server started at http://localhost:5000`);
});