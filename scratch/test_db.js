const mongoose = require('mongoose');
const dns = require('dns');

// Fix SRV DNS resolution on Windows networks
dns.setServers(['8.8.8.8', '1.1.1.1']);

const uri = 'mongodb+srv://ia64744_db_user:UpqDoyYDVQO900ku@bbhcluster.eckhqah.mongodb.net/biswas_battery_house?retryWrites=true&w=majority';

console.log('Testing connection to MongoDB Atlas with Google DNS (8.8.8.8)...');

mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('SUCCESS: Connected to MongoDB Atlas!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('FAILURE: MongoDB Connection Error:', err);
    process.exit(1);
  });
