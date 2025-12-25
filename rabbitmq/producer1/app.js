
const amqp = require('amqplib');
const { faker } = require('@faker-js/faker');

async function send() {
  const conn = await amqp.connect('amqp://localhost');
  const ch = await conn.createChannel();
  await ch.assertQueue('messages');

  const msg = {
    id: faker.string.uuid(),
    name: faker.person.fullName(),
    email: faker.internet.email()
  };

  ch.sendToQueue('messages', Buffer.from(JSON.stringify(msg)));
  console.log('Sent:', msg);
}

setInterval(send, 5000);
