const mongoose = require('mongoose');
const dns = require('node:dns');

dns.setServers(['8.8.8.8', '1.1.1.1']);

const MONGODB_URI = 'mongodb+srv://ia64744_db_user:UpqDoyYDVQO900ku@bbhcluster.eckhqah.mongodb.net/biswas_battery_house?retryWrites=true&w=majority';

async function run() {
  await mongoose.connect(MONGODB_URI);
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log('Collections:', collections.map(c => c.name));
  const prods = await mongoose.connection.collection('products').find({}).toArray();
  console.log('All Products:', prods.map(p => ({ id: p._id, name: p.name, category: p.category })));
  process.exit(0);
}

run();
