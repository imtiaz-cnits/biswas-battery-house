const mongoose = require('mongoose');
const dns = require('node:dns');

dns.setServers(['8.8.8.8', '1.1.1.1']);

const MONGODB_URI = 'mongodb+srv://ia64744_db_user:UpqDoyYDVQO900ku@bbhcluster.eckhqah.mongodb.net/biswas_battery_house?retryWrites=true&w=majority';

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to Atlas');
  const res = await mongoose.connection.collection('products').deleteMany({
    $or: [
      { category: 'Motorcycle' },
      { name: { $regex: 'Motorcycle', $options: 'i' } },
      { name: { $regex: 'Bike Power', $options: 'i' } }
    ]
  });
  console.log('Deleted Motorcycle products count:', res.deletedCount);
  process.exit(0);
}

run();
