@echo off
echo Starting Backend Server...
start "Backend Server" cmd /k "node index.js"

echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd Frontend\user-app && npm start"

echo Both servers are starting up!
