import { config } from './config.js';
import app from './app.js';

app.listen(config.port, () => console.log(`srv-gestion escuchando en :${config.port}`));
