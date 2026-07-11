const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connect = require('./src/db/config.db')
const authroutes = require('./src/routes/auth.route')
const userroutes = require('./src/routes/user.route')
const fileRouter = require('./src/routes/file.route')
const companyRoutes = require('./src/routes/company.route')
const jobRoutes = require('./src/routes/job.route')
const applicationRoutes = require('./src/routes/application.route')
const notificationRoutes = require('./src/routes/notification.route')
const messageRoutes = require('./src/routes/message.route')
const errorMiddleware = require('./src/middlewares/error.middleware');


const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"]
  }
});
app.set('io', io);

app.use(cors());
connect();
app.use(express.json())
app.use('/uploads',express.static(path.join(__dirname,'uploads')))

//Routes
app.use('/auth', authroutes);
app.use('/user', userroutes);
app.use('/file', fileRouter);
app.use('/company', companyRoutes);
app.use('/job', jobRoutes);
app.use('/application', applicationRoutes);
app.use('/notification', notificationRoutes);
app.use('/message', messageRoutes);

app.use(errorMiddleware);

io.on('connection', (socket) => {
    socket.on('join', (userId) => {
        socket.join(userId);
    });
    socket.on('disconnect', () => {});
});

server.listen(process.env.PORT || 9000, () => {
    console.log('Server is started');
});