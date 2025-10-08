import http from 'http';
import fs from 'fs';
import path from 'path';

const server = http.createServer((req, res) => {
    const url = req.url;
    const method = req.method;

    res.setHeader("Content-Type", "application/json");

    if (url === '/users' && method === 'GET') {
        try {
            const users = fs.readFileSync(path.join(__dirname, 'db', 'users.json'), 'utf-8');
            res.end(users);
        } catch (error) {
            res.statusCode = 500;
            res.end(JSON.stringify({ message: 'Error reading users data' }));
        }
    } else if (url === '/users/create' && method === 'POST') {
        let newUser = '';

        req.on('data', (chunk) => {
            newUser += chunk.toString();
        });

        req.on('end', () => {
            try {
                const users = fs.readFileSync(path.join(__dirname, 'db', 'users.json'), 'utf-8');
                const userList = JSON.parse(users);
                const user = JSON.parse(newUser);
                user.id = userList.length ? userList[userList.length - 1].id + 1 : 1;

                userList.push(user);
                fs.writeFileSync(path.join(__dirname, 'db', 'users.json'), JSON.stringify(userList, null, 4));

                res.end(JSON.stringify({ message: "User created successfully", user }));
            } catch (error) {
                res.statusCode = 500;
                res.end(JSON.stringify({ message: 'Error creating user' }));
            }
        });
    } else {
        res.statusCode = 404;
        res.end(JSON.stringify({ message: 'Route not found' }));
    }
});

const PORT = 4000;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});