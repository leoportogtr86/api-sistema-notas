import express, {Request, Response} from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import alunosRouter from './routes/alunos';
import disciplinasRouter from './routes/disciplinas';
import notasRouter from './routes/notas';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';
const mongodbUri = process.env.MONGODB_URI || '';


app.use(express.json());

app.use('/alunos', alunosRouter);
app.use('/disciplinas', disciplinasRouter);
app.use('/notas', notasRouter);

app.get("/", (req: Request, res: Response) => {
    res.send("Rota inicial");
})

async function start() {
    if (!mongodbUri) throw new Error('MONGODB_URI obrigatória');
    await mongoose.connect(mongodbUri);
    app.listen(PORT, HOST, () => console.log('API pronta'));
}

start().catch(() => {
    console.error('Falha ao iniciar API: verifique MONGODB_URI e a conexão.');
    process.exit(1);
});