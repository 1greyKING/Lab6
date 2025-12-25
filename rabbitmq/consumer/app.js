
const amqp = require('amqplib');
const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/rabbitmq');

const Msg = mongoose.model('Msg', {
  id: String,
  name: String,
  email: String
});

async function consume() {
  const conn = await amqp.connect('amqp://localhost');
  const ch = await conn.createChannel();
  await ch.assertQueue('messages');

  ch.consume('messages', async msg => {
    const data = JSON.parse(msg.content.toString());
    await Msg.create(data);
    console.log('Saved:', data);
    ch.ack(msg);
  });
}

consume();
