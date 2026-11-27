const express = require('express');
require('dotenv').config();
const PORT = process.env.PORT || 3030
require('./database/database');
const userRouter = require('./router/userRouter.js');



const app = express();
app.use(express.json());
app.use(userRouter);




app.listen(PORT, () => {
    console.log(`Server is Running on PORT: ${PORT}`)
})





