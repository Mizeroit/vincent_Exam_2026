const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');

let server;

before(async () => {
    server = spawn(process.execPath, ['server.js'], {
        env: { ...process.env, PORT: '3100' },
        stdio: 'ignore'
    });

    let ready = false;

    for (let i = 0; i < 50; i++) {
        try {
            const response = await fetch('http://localhost:3100/');
            if (response.ok) {
                ready = true;
                break;
            }
        } catch (error) {
            await new Promise(resolve => setTimeout(resolve, 200));
        }
    }

    assert.ok(ready, 'Server did not start');
});

after(() => {
    if (server) server.kill();
});

test('Home page loads successfully', async () => {
    const response = await fetch('http://localhost:3100/');
    assert.equal(response.status, 200);
});

test('BMI chart loads successfully', async () => {
    const response = await fetch('http://localhost:3100/chart');
    assert.equal(response.status, 200);
});

test('BMI calculation returns the expected result', async () => {
    const response = await fetch('http://localhost:3100/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: 'weight=70&height=1.75'
    });

    const result = await response.text();
    assert.equal(response.status, 200);
    assert.ok(result.includes('22.86'));
});
